import {
  MAX_PLAYERS,
  MIN_PLAYERS,
  GameEngineError,
  type ContentSelector,
  type GameContent,
  type GamePhase,
  type GameState,
  type OutcomeSignal,
  type Player,
  type PlayerGameView,
  type PrivateRoleView,
  type PublicGameView,
  type RandomSource,
  type Role,
  type RoundResult,
  type SeatKind,
  type SessionDifficulty,
  type VoteResolution,
} from "./game-types";
import {
  autoImposterCount,
  guessesMatch,
  normalizeGuess,
  resolveImposterCount,
  roomHintStrength,
  ROUNDS_PER_MATCH,
  type ImposterCountSetting,
} from "./rules";

export interface CreateGameOptions {
  roomId?: string;
  random?: RandomSource;
}

export interface AddPlayerOptions {
  id?: string;
  reconnectId?: string;
  seat?: SeatKind;
  random?: RandomSource;
}

function fail(
  code: ConstructorParameters<typeof GameEngineError>[0],
  message: string,
): never {
  throw new GameEngineError(code, message);
}

function requirePhase(state: GameState, phase: GamePhase): void {
  if (state.phase !== phase) {
    fail("invalid-phase", `Expected phase ${phase}, got ${state.phase}`);
  }
}

function requirePlayer(state: GameState, playerId: string): Player {
  const player = state.players.find((candidate) => candidate.id === playerId);
  if (!player) fail("player-not-found", `Unknown player: ${playerId}`);
  return player;
}

/**
 * Uses Web Crypto and rejection sampling, avoiding the bias introduced by
 * rounding Math.random(). Tests can inject a deterministic RandomSource.
 */
export function createCryptoRandomSource(): RandomSource {
  const cryptoObject = globalThis.crypto;
  if (!cryptoObject?.getRandomValues) {
    fail("invalid-random-source", "Web Crypto is unavailable");
  }

  return {
    integer(maxExclusive: number): number {
      if (
        !Number.isSafeInteger(maxExclusive) ||
        maxExclusive <= 0 ||
        maxExclusive > 0x1_0000_0000
      ) {
        fail(
          "invalid-random-source",
          "maxExclusive must be an integer from 1 through 2^32",
        );
      }

      const range = 0x1_0000_0000;
      const limit = range - (range % maxExclusive);
      const buffer = new Uint32Array(1);
      do {
        cryptoObject.getRandomValues(buffer);
      } while (buffer[0] >= limit);
      return buffer[0] % maxExclusive;
    },
  };
}

function randomId(prefix: string, random: RandomSource): string {
  const alphabet =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  let value = `${prefix}_`;
  for (let index = 0; index < 24; index += 1) {
    value += alphabet[random.integer(alphabet.length)];
  }
  return value;
}

function shuffle<T>(values: readonly T[], random: RandomSource): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = random.integer(index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function imposterCountFor(
  playerCount: number,
  setting: ImposterCountSetting = "auto",
): number {
  try {
    return resolveImposterCount(setting, playerCount);
  } catch {
    fail(
      "invalid-player-count",
      `A round requires ${MIN_PLAYERS} to ${MAX_PLAYERS} players`,
    );
  }
}

export function createGame(options: CreateGameOptions = {}): GameState {
  const random = options.random ?? createCryptoRandomSource();
  return {
    roomId: options.roomId ?? randomId("room", random),
    phase: "lobby",
    players: [],
    roles: {},
    speakingOrder: [],
    revealedBy: [],
    clueRound: 1,
    clues: {},
    votes: {},
    content: null,
    contentHistory: [],
    voteResolution: null,
    guessUsed: false,
    result: null,
    sessionDifficulty: {
      current: "balanced",
      consecutiveEarlyCatches: 0,
      consecutiveImposterWins: 0,
      playerSignals: {},
    },
    rematch: { requestedBy: [], ready: false, round: 1 },
  };
}

export function addPlayer(
  state: GameState,
  name: string,
  options: AddPlayerOptions = {},
): GameState {
  requirePhase(state, "lobby");
  if (state.players.length >= MAX_PLAYERS) {
    fail("invalid-player-count", `At most ${MAX_PLAYERS} players are allowed`);
  }
  const normalizedName = name.trim();
  if (!normalizedName) fail("invalid-name", "Player name cannot be empty");

  const random = options.random ?? createCryptoRandomSource();
  const id = options.id ?? randomId("player", random);
  const reconnectId = options.reconnectId ?? randomId("reconnect", random);
  if (
    state.players.some(
      (player) =>
        player.id === id ||
        player.reconnectId === reconnectId ||
        player.name.toLowerCase() === normalizedName.toLowerCase(),
    )
  ) {
    fail("duplicate-player", "Player id, reconnect id, and name must be unique");
  }

  return {
    ...state,
    players: [
      ...state.players,
      {
        id,
        reconnectId,
        name: normalizedName,
        seat: options.seat ?? "remote",
        connected: true,
      },
    ],
  };
}

export function removePlayer(state: GameState, playerId: string): GameState {
  requirePhase(state, "lobby");
  requirePlayer(state, playerId);
  return {
    ...state,
    players: state.players.filter((player) => player.id !== playerId),
  };
}

export function setPlayerConnected(
  state: GameState,
  playerId: string,
  connected: boolean,
): GameState {
  requirePlayer(state, playerId);
  return {
    ...state,
    players: state.players.map((player) =>
      player.id === playerId ? { ...player, connected } : player,
    ),
  };
}

export function reconnectPlayer(
  state: GameState,
  reconnectId: string,
): { state: GameState; playerId: string } {
  const player = state.players.find(
    (candidate) => candidate.reconnectId === reconnectId,
  );
  if (!player) fail("invalid-reconnect-id", "Reconnect identifier is invalid");
  return {
    state: setPlayerConnected(state, player.id, true),
    playerId: player.id,
  };
}

function validateContent(content: GameContent): GameContent {
  if (
    !content ||
    typeof content.id !== "string" ||
    !content.id.trim() ||
    typeof content.answer !== "string" ||
    !normalizeGuess(content.answer)
  ) {
    fail("invalid-content", "Selected content needs a non-empty id and answer");
  }
  return { ...content, id: content.id.trim(), answer: content.answer.trim() };
}

export function startGame(
  state: GameState,
  selectContent: ContentSelector,
  random: RandomSource = createCryptoRandomSource(),
  setting: ImposterCountSetting = "auto",
): GameState {
  requirePhase(state, "lobby");
  if (state.players.length < MIN_PLAYERS || state.players.length > MAX_PLAYERS) {
    fail(
      "invalid-player-count",
      `A round requires ${MIN_PLAYERS} to ${MAX_PLAYERS} players`,
    );
  }
  const imposterCount = imposterCountFor(state.players.length, setting);
  const playerIds = state.players.map((player) => player.id);
  const roleOrder = shuffle(playerIds, random);
  const imposterIds = new Set(roleOrder.slice(0, imposterCount));
  const roles = Object.fromEntries(
    playerIds.map((id) => [
      id,
      imposterIds.has(id) ? "imposter" : "civilian",
    ]),
  ) as Record<string, Role>;
  const content = validateContent(
    selectContent({
      difficulty: state.sessionDifficulty.current,
      playerCount: state.players.length,
      imposterCount,
      previousContentIds: state.contentHistory,
    }),
  );

  return {
    ...state,
    phase: "reveal",
    roles,
    speakingOrder: shuffle(playerIds, random),
    revealedBy: [],
    clueRound: 1,
    clues: {},
    votes: {},
    content,
    contentHistory: [...state.contentHistory, content.id],
    voteResolution: null,
    guessUsed: false,
    result: null,
    rematch: { ...state.rematch, requestedBy: [], ready: false },
  };
}

export function revealRole(state: GameState, playerId: string): GameState {
  requirePhase(state, "reveal");
  requirePlayer(state, playerId);
  if (state.revealedBy.includes(playerId)) {
    fail("already-revealed", "This player already viewed their role");
  }
  const revealedBy = [...state.revealedBy, playerId];
  return {
    ...state,
    revealedBy,
    phase: revealedBy.length === state.players.length ? "clues" : "reveal",
  };
}

export function submitClue(
  state: GameState,
  playerId: string,
  clue: string,
): GameState {
  requirePhase(state, "clues");
  requirePlayer(state, playerId);
  if (Object.hasOwn(state.clues, playerId)) {
    fail("already-submitted", "This player already submitted a clue");
  }
  const expected = state.speakingOrder[Object.keys(state.clues).length];
  if (expected !== playerId) {
    fail("not-your-turn", `It is ${expected}'s turn to give a clue`);
  }
  const normalizedClue = clue.trim();
  if (!normalizedClue) fail("invalid-name", "Clue cannot be empty");
  const clues = { ...state.clues, [playerId]: normalizedClue };
  if (Object.keys(clues).length < state.players.length) {
    return { ...state, clues, phase: "clues" };
  }
  if (state.clueRound < ROUNDS_PER_MATCH) {
    return { ...state, clues, phase: "round-break" };
  }
  return { ...state, clues, phase: "vote" };
}

/** Opens the next speaking round. The word and the roles stay the same. */
export function continueClueRound(state: GameState): GameState {
  requirePhase(state, "round-break");
  if (state.clueRound >= ROUNDS_PER_MATCH) {
    fail("invalid-phase", "The speaking rounds are already finished");
  }
  return {
    ...state,
    phase: "clues",
    clueRound: state.clueRound + 1,
    clues: {},
  };
}

function resolveVotes(
  state: GameState,
  votes: Readonly<Record<string, string>>,
): VoteResolution {
  const counts: Record<string, number> = {};
  for (const targetId of Object.values(votes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }
  const highest = Math.max(...Object.values(counts));
  const leaders = Object.keys(counts).filter(
    (playerId) => counts[playerId] === highest,
  );
  const tied = leaders.length !== 1;
  const accusedPlayerId = tied ? null : leaders[0];
  return {
    counts,
    accusedPlayerId,
    tied,
    accusedRole: accusedPlayerId ? state.roles[accusedPlayerId] : null,
  };
}

function adaptDifficulty(
  previous: SessionDifficulty,
  state: GameState,
  winner: RoundResult["winner"],
): SessionDifficulty {
  const signal: OutcomeSignal = winner === "imposters" ? "won" : "caught";
  const playerSignals: Record<string, OutcomeSignal[]> = {
    ...Object.fromEntries(
      Object.entries(previous.playerSignals).map(([id, history]) => [
        id,
        [...history],
      ]),
    ),
  };
  const imposterIds = Object.entries(state.roles)
    .filter(([, role]) => role === "imposter")
    .map(([id]) => id);
  for (const id of imposterIds) {
    playerSignals[id] = [...(playerSignals[id] ?? []), signal];
  }
  const adapted = roomHintStrength({
    mode: "auto",
    current: previous.current,
    imposterSignals: imposterIds.map((id) => playerSignals[id] ?? []),
  });
  const consecutiveEarlyCatches =
    winner === "civilians" ? previous.consecutiveEarlyCatches + 1 : 0;
  const consecutiveImposterWins =
    winner === "imposters" ? previous.consecutiveImposterWins + 1 : 0;
  return {
    current: adapted.strength,
    consecutiveEarlyCatches: adapted.adjusted ? 0 : consecutiveEarlyCatches,
    consecutiveImposterWins: adapted.adjusted ? 0 : consecutiveImposterWins,
    playerSignals,
  };
}

function completeRound(
  state: GameState,
  result: RoundResult,
): GameState {
  return {
    ...state,
    phase: "recap",
    result,
    sessionDifficulty: adaptDifficulty(state.sessionDifficulty, state, result.winner),
  };
}

export function castVote(
  state: GameState,
  voterId: string,
  targetId: string,
): GameState {
  requirePhase(state, "vote");
  requirePlayer(state, voterId);
  if (!state.players.some((player) => player.id === targetId)) {
    fail("invalid-target", `Unknown vote target: ${targetId}`);
  }
  if (voterId === targetId) fail("self-vote", "Players cannot vote for themselves");
  if (Object.hasOwn(state.votes, voterId)) {
    fail("already-submitted", "This player already voted");
  }

  const votes = { ...state.votes, [voterId]: targetId };
  if (Object.keys(votes).length < state.players.length) {
    return { ...state, votes };
  }

  const voteResolution = resolveVotes(state, votes);
  return { ...state, votes, voteResolution, phase: "vote-reveal" };
}

/** Leaves the vote tally on screen until the table chooses to continue. */
export function continueAfterVotes(state: GameState): GameState {
  requirePhase(state, "vote-reveal");
  const voteResolution = state.voteResolution;
  if (!voteResolution) fail("invalid-phase", "Votes are not resolved");
  if (voteResolution.tied) {
    return completeRound(state, {
      winner: "imposters",
      reason: "vote-tie",
      accusedPlayerId: null,
      guessedAnswer: null,
      correctAnswer: state.content!.answer,
    });
  }
  if (voteResolution.accusedRole === "civilian") {
    return completeRound(state, {
      winner: "imposters",
      reason: "civilian-accused",
      accusedPlayerId: voteResolution.accusedPlayerId,
      guessedAnswer: null,
      correctAnswer: state.content!.answer,
    });
  }
  return { ...state, phase: "guess" };
}

export { autoImposterCount, normalizeGuess };

export function submitGuess(
  state: GameState,
  playerId: string,
  guess: string,
): GameState {
  requirePhase(state, "guess");
  requirePlayer(state, playerId);
  if (state.roles[playerId] !== "imposter") {
    fail("not-imposter", "Only an imposter may use the team's guess");
  }
  if (state.guessUsed) fail("guess-already-used", "The team guess was already used");

  const correct = guessesMatch(guess, state.content!.answer);
  return completeRound(
    { ...state, guessUsed: true },
    {
      winner: correct ? "imposters" : "civilians",
      reason: correct ? "correct-guess" : "incorrect-guess",
      accusedPlayerId: state.voteResolution!.accusedPlayerId,
      guessedAnswer: guess,
      correctAnswer: state.content!.answer,
    },
  );
}

export function requestRematch(
  state: GameState,
  playerId: string,
): GameState {
  requirePhase(state, "recap");
  requirePlayer(state, playerId);
  const requestedBy = state.rematch.requestedBy.includes(playerId)
    ? state.rematch.requestedBy
    : [...state.rematch.requestedBy, playerId];
  return {
    ...state,
    rematch: {
      ...state.rematch,
      requestedBy,
      ready: requestedBy.length === state.players.length,
    },
  };
}

/** Resets round data while retaining roster, reconnect ids, and session tuning. */
export function resetForRematch(state: GameState): GameState {
  requirePhase(state, "recap");
  if (!state.rematch.ready) {
    fail("invalid-phase", "Every player must request the rematch first");
  }
  return {
    ...state,
    phase: "lobby",
    roles: {},
    speakingOrder: [],
    revealedBy: [],
    clueRound: 1,
    clues: {},
    votes: {},
    content: null,
    voteResolution: null,
    guessUsed: false,
    result: null,
    rematch: {
      requestedBy: [],
      ready: false,
      round: state.rematch.round + 1,
    },
  };
}

export function getPrivateRoleView(
  state: GameState,
  playerId: string,
): PrivateRoleView | null {
  requirePlayer(state, playerId);
  const role = state.roles[playerId];
  if (!role || !state.content) return null;
  const fellowImposterIds =
    role === "imposter"
      ? state.players
          .map((player) => player.id)
          .filter(
            (candidateId) =>
              candidateId !== playerId &&
              state.roles[candidateId] === "imposter",
          )
      : [];
  return {
    playerId,
    role,
    category: state.content.category,
    ...(role === "civilian"
      ? {
          answer: state.content.answer,
          hint: state.content.civilianHint,
        }
      : {
          hint: state.content.imposterHint,
          personality: state.content.personality,
          strength: state.content.difficulty ?? state.sessionDifficulty.current,
        }),
    fellowImposterIds,
  };
}

export function getPublicView(state: GameState): PublicGameView {
  return {
    roomId: state.roomId,
    phase: state.phase,
    players: state.players.map((player) => ({
      id: player.id,
      name: player.name,
      seat: player.seat,
      connected: player.connected,
    })),
    speakingOrder: state.speakingOrder,
    revealedPlayerIds: state.revealedBy,
    clueRound: state.clueRound,
    clues: state.clues,
    votedPlayerIds: Object.keys(state.votes),
    votes:
      state.phase === "vote-reveal" || state.phase === "guess" || state.phase === "recap"
        ? state.votes
        : null,
    voteResolution: state.voteResolution,
    result: state.result,
    rematch: state.rematch,
  };
}

export function getPlayerView(
  state: GameState,
  playerId: string,
): PlayerGameView {
  const me = requirePlayer(state, playerId);
  return {
    ...getPublicView(state),
    me,
    role: getPrivateRoleView(state, playerId),
  };
}

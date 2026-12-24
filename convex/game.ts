import type { GenericMutationCtx, GenericQueryCtx } from "convex/server";
import { v } from "convex/values";
import type { DataModel, Id } from "./_generated/dataModel";

import {
  chooseNonRepeatingWord,
  getHint,
  selectHintStyle,
  type HintStyle,
  type HintStyleSelection,
} from "../src/lib/content";
import {
  autoImposterCount,
  guessesMatch,
  resolveImposterCount,
  ROUNDS_PER_MATCH,
  roomHintStrength,
  type HintStrength,
  type HintStrengthMode,
  type ImposterCountSetting,
} from "../src/lib/rules";
import { mutation, query } from "./_generated/server";

type Phase = "lobby" | "reveal" | "clues" | "round-break" | "vote" | "vote-reveal" | "guess" | "recap";
type Role = "civilian" | "imposter";
type Winner = "civilians" | "imposters";
type DbCtx = GenericMutationCtx<DataModel> | GenericQueryCtx<DataModel>;
type MutationCtx = GenericMutationCtx<DataModel>;
type RoomId = Id<"rooms">;
type PlayerId = Id<"players">;

interface PlayerDoc {
  _id: PlayerId;
  roomId: RoomId;
  seatToken: string;
  name: string;
  connection: "remote" | "hotseat";
  voiceMode: "open" | "push" | "listen";
  connected: boolean;
  sessionSignals: Array<"caught" | "won">;
  joinedAt: number;
  controllerSeatToken?: string;
  deviceId?: string;
}

interface RoomSettings {
  imposterCount?: "auto" | number;
  hintPersonality?: HintStyleSelection;
  difficultyMode?: "auto" | "strong" | "balanced" | "indirect" | "easy" | "hard";
  voiceEnabled?: boolean;
  enabledGroups?: string[];
}

interface SecretContent {
  wordId: string;
  answer: string;
  categoryId: string;
  category: string;
  imposterHint: string;
  hintPersonality: HintStyle;
  hintStrength: HintStrength;
}

interface VoteResolution {
  counts: Record<string, number>;
  accusedPlayerId: string | null;
  tied: boolean;
  accusedRole: Role | null;
}

interface MatchScore {
  civilians: number;
  imposters: number;
}

interface RoundResult {
  winner: Winner;
  reason:
    | "vote-tie"
    | "civilian-accused"
    | "correct-guess"
    | "incorrect-guess";
  accusedPlayerId: string | null;
  guessedAnswer: string | null;
  correctAnswer: string;
}

interface RoundState {
  number: number;
  phase: Phase;
  roles: Record<string, Role>;
  speakingOrder: string[];
  revealedBy: string[];
  clueRound?: number;
  clues: Record<string, string>;
  votes: Record<string, string>;
  secret: SecretContent;
  voteResolution: VoteResolution | null;
  guessUsed: boolean;
  result: RoundResult | null;
  matchScore?: MatchScore;
  rematchRequestedBy: string[];
}

interface RoomDoc {
  _id: RoomId;
  code: string;
  hostToken: string;
  hostPlayerId?: PlayerId;
  currentStrength?: string;
  phase: string;
  settings: RoomSettings;
  usedWordIds: string[];
  recentCategoryIds: string[];
  round?: RoundState;
  updatedAt: number;
}

function fail(message: string): never {
  throw new Error(message);
}

function normalizeToken(token: string, label: string): string {
  const normalized = token.trim();
  if (normalized.length < 16 || normalized.length > 256) {
    fail(`${label} is invalid`);
  }
  return normalized;
}

async function loadRoom(ctx: DbCtx, roomId: RoomId): Promise<RoomDoc> {
  const room = await ctx.db.get(roomId);
  if (!room) fail("Room not found");
  return room as unknown as RoomDoc;
}

async function loadPlayers(ctx: DbCtx, roomId: RoomId): Promise<PlayerDoc[]> {
  const players = await ctx.db
    .query("players")
    .withIndex("by_room", (q) => q.eq("roomId", roomId))
    .collect();
  return players as unknown as PlayerDoc[];
}

async function authorizeSeat(
  ctx: DbCtx,
  roomId: RoomId,
  seatToken: string,
): Promise<PlayerDoc> {
  const token = normalizeToken(seatToken, "Seat token");
  const players = await ctx.db
    .query("players")
    .withIndex("by_room", (q) => q.eq("roomId", roomId))
    .collect();
  const player = players.find((candidate) => candidate.seatToken === token);
  if (!player) fail("Seat access required");
  return player as unknown as PlayerDoc;
}

async function authorizeActor(
  ctx: DbCtx,
  roomId: RoomId,
  seatToken: string,
  onBehalfOf?: PlayerId,
): Promise<PlayerDoc> {
  const actor = await authorizeSeat(ctx, roomId, seatToken);
  if (!onBehalfOf || String(onBehalfOf) === String(actor._id)) {
    return actor;
  }
  const target = await ctx.db.get(onBehalfOf);
  if (!target) fail("Seat access required");
  const player = target as unknown as PlayerDoc;
  if (String(player.roomId) !== String(roomId)) fail("Seat access required");
  if (player.controllerSeatToken !== actor.seatToken) fail("Seat access required");
  return player;
}

function authorizeHost(room: RoomDoc, hostToken: string): void {
  if (room.hostToken !== normalizeToken(hostToken, "Host token")) {
    fail("Host access required");
  }
}

function requireRound(room: RoomDoc, phase: Phase): RoundState {
  const round = room.round;
  if (!round || room.phase !== phase || round.phase !== phase) {
    fail(`Round is not in the ${phase} phase`);
  }
  return round;
}

function shuffled<T>(values: readonly T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function selectedImposterCount(settings: RoomSettings, playerCount: number): number {
  const configured = settings.imposterCount;
  if (configured === 1 || configured === 2 || configured === 3) {
    return resolveImposterCount(configured, playerCount);
  }
  return resolveImposterCount(
    autoImposterCount(playerCount) as ImposterCountSetting,
    playerCount,
  );
}

function mapDifficultyMode(mode: RoomSettings["difficultyMode"]): HintStrengthMode {
  if (mode === "easy" || mode === "strong") return "strong";
  if (mode === "hard" || mode === "indirect") return "indirect";
  if (mode === "balanced") return "balanced";
  return "auto";
}

function asHintStrength(value: string | undefined): HintStrength {
  if (value === "strong" || value === "balanced" || value === "indirect") {
    return value;
  }
  return "balanced";
}

function hintStyle(settings: RoomSettings): HintStyleSelection {
  const style = settings.hintPersonality;
  if (
    style === "classic" ||
    style === "detective" ||
    style === "sensory" ||
    style === "storyteller" ||
    style === "chaotic" ||
    style === "cryptic"
  ) {
    return style;
  }
  return "mixed";
}

function publicPlayer(player: PlayerDoc) {
  return {
    _id: player._id,
    name: player.name,
    connection: player.connection,
    voiceMode: player.voiceMode,
    connected: player.connected,
    joinedAt: player.joinedAt,
  };
}

function publicRound(round: RoundState | undefined) {
  if (!round) return null;
  const recap =
    round.phase === "recap"
      ? {
          secret: {
            answer: round.secret.answer,
            category: round.secret.category,
            hint: round.secret.imposterHint,
            personality: round.secret.hintPersonality,
            strength: round.secret.hintStrength,
          },
          roles: round.roles,
          votes: round.votes,
          result: round.result,
        }
      : null;
  return {
    number: round.number,
    phase: round.phase,
    speakingOrder: round.speakingOrder,
    revealedPlayerIds: round.revealedBy,
    clueRound: round.clueRound ?? 1,
    clues: round.clues,
    votedPlayerIds: Object.keys(round.votes),
    voteResolution: round.voteResolution
      ? {
          counts: round.voteResolution.counts,
          accusedPlayerId: round.voteResolution.accusedPlayerId,
          tied: round.voteResolution.tied,
        }
      : null,
    rematchRequestedBy: round.rematchRequestedBy,
    votes:
      round.phase === "vote-reveal" || round.phase === "guess" || round.phase === "recap"
        ? round.votes
        : {},
    matchScore: round.matchScore ?? { civilians: 0, imposters: 0 },
    recap,
  };
}

function resolveVotes(round: RoundState): VoteResolution {
  const counts: Record<string, number> = {};
  for (const targetId of Object.values(round.votes)) {
    counts[targetId] = (counts[targetId] ?? 0) + 1;
  }
  const highest = Math.max(-1, ...Object.values(counts));
  const leaders = Object.keys(counts).filter((id) => counts[id] === highest);
  const accusedPlayerId = leaders.length === 1 ? leaders[0] : null;
  return {
    counts,
    accusedPlayerId,
    tied: accusedPlayerId === null,
    accusedRole: accusedPlayerId ? round.roles[accusedPlayerId] : null,
  };
}

function votesAreComplete(round: RoundState, players: PlayerDoc[]): boolean {
  const disconnectedUnvoted = players.filter(
    (player) =>
      !player.connected && !Object.hasOwn(round.votes, String(player._id)),
  ).length;
  return Object.keys(round.votes).length + disconnectedUnvoted >= players.length;
}

function completed(
  round: RoundState,
  winner: Winner,
  reason: RoundResult["reason"],
  guessedAnswer: string | null,
): RoundState {
  const current = round.matchScore ?? { civilians: 0, imposters: 0 };
  return {
    ...round,
    phase: "recap",
    matchScore: {
      civilians: current.civilians + (winner === "civilians" ? 1 : 0),
      imposters: current.imposters + (winner === "imposters" ? 1 : 0),
    },
    result: {
      winner,
      reason,
      accusedPlayerId: round.voteResolution?.accusedPlayerId ?? null,
      guessedAnswer,
      correctAnswer: round.secret.answer,
    },
  };
}

function withClue(round: RoundState, playerId: string, clue: string): RoundState {
  if (Object.hasOwn(round.clues, playerId)) fail("Clue was already submitted");
  const expected = round.speakingOrder[Object.keys(round.clues).length];
  if (expected !== playerId) fail("It is not this seat's turn");
  const clues = { ...round.clues, [playerId]: clue };
  if (Object.keys(clues).length < round.speakingOrder.length) {
    return { ...round, phase: "clues", clues };
  }
  const clueRound = round.clueRound ?? 1;
  if (clueRound < ROUNDS_PER_MATCH) {
    return { ...round, phase: "round-break", clues, clueRound };
  }
  return { ...round, phase: "vote", clues, clueRound };
}

async function markOutcomeSignals(
  ctx: MutationCtx,
  players: PlayerDoc[],
  round: RoundState,
): Promise<void> {
  const winner = round.result?.winner;
  if (!winner) return;
  const signal: "caught" | "won" = winner === "imposters" ? "won" : "caught";
  await Promise.all(
    players.map((player) => {
      const role = round.roles[player._id];
      if (role !== "imposter") return Promise.resolve();
      return ctx.db.patch(player._id, {
        sessionSignals: [...player.sessionSignals, signal].slice(-20),
      });
    }),
  );
}

async function persistVoteRound(
  ctx: MutationCtx,
  room: RoomDoc,
  round: RoundState,
  players: PlayerDoc[],
): Promise<void> {
  if (!votesAreComplete(round, players)) {
    await ctx.db.patch(room._id, {
      round: round as never,
      updatedAt: Date.now(),
    });
    return;
  }

  const voteResolution = resolveVotes(round);
  const resolved: RoundState = { ...round, voteResolution, phase: "vote-reveal" };
  await ctx.db.patch(room._id, {
    phase: "vote-reveal",
    round: resolved as never,
    updatedAt: Date.now(),
  });
}

async function listMessages(ctx: DbCtx, roomId: RoomId) {
  const messages = await ctx.db
    .query("messages")
    .withIndex("by_room", (q) => q.eq("roomId", roomId))
    .order("desc")
    .take(40);
  return messages.reverse().map((message) => ({
    _id: message._id,
    playerId: message.playerId,
    playerName: message.playerName,
    body: message.body,
    createdAt: message.createdAt,
  }));
}

async function clearMessages(ctx: MutationCtx, roomId: RoomId) {
  const existing = await ctx.db
    .query("messages")
    .withIndex("by_room", (q) => q.eq("roomId", roomId))
    .collect();
  await Promise.all(existing.map((message) => ctx.db.delete(message._id)));
}

export const startRound = mutation({
  args: { roomId: v.id("rooms"), hostToken: v.string() },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    authorizeHost(room, args.hostToken);
    const players = await loadPlayers(ctx, room._id);
    if (players.length < 3 || players.length > 12) {
      fail("A round requires 3 to 12 players");
    }
    if (room.phase !== "lobby" && room.phase !== "recap") {
      fail("The room is not ready to start");
    }
    if (room.phase === "recap" && !room.round?.result) {
      fail("Finish the round before starting the next one");
    }

    await clearMessages(ctx, room._id);

    const imposterCount = selectedImposterCount(room.settings, players.length);
    const roleOrder = shuffled(players.map((player) => String(player._id)));
    const imposters = new Set(roleOrder.slice(0, imposterCount));
    const roles = Object.fromEntries(
      players.map((player) => [
        String(player._id),
        imposters.has(String(player._id)) ? "imposter" : "civilian",
      ]),
    ) as Record<string, Role>;
    const seed = `${room._id}|${Date.now()}|${Math.random()}`;
    const enabledGroups = room.settings.enabledGroups ?? [];
    const word = chooseNonRepeatingWord({
      seed,
      excludeWords: room.usedWordIds,
      recentCategories: room.recentCategoryIds,
      categoryCooldown: Math.min(5, room.recentCategoryIds.length),
      groups: enabledGroups.length > 0 ? enabledGroups : undefined,
    });
    if (!word) fail("No unused words remain");
    const selectedStyle = selectHintStyle(hintStyle(room.settings), word, seed);
    const current = asHintStrength(room.currentStrength);
    const { strength: selectedStrength } = roomHintStrength({
      mode: mapDifficultyMode(room.settings.difficultyMode),
      current,
      imposterSignals: players
        .filter((player) => imposters.has(String(player._id)))
        .map((player) => player.sessionSignals),
    });
    const secret: SecretContent = {
      wordId: word.id,
      answer: word.word,
      categoryId: word.categoryId,
      category: word.category,
      hintPersonality: selectedStyle,
      hintStrength: selectedStrength,
      imposterHint: getHint({
        word,
        style: selectedStyle,
        strength: selectedStrength,
        seed,
      }),
    };
    const round: RoundState = {
      number: 1,
      phase: "reveal",
      roles,
      speakingOrder: shuffled(players.map((player) => String(player._id))),
      revealedBy: [],
      clueRound: 1,
      clues: {},
      votes: {},
      secret,
      voteResolution: null,
      guessUsed: false,
      result: null,
      matchScore: { civilians: 0, imposters: 0 },
      rematchRequestedBy: [],
    };
    await ctx.db.patch(room._id, {
      phase: "reveal",
      round,
      currentStrength: selectedStrength,
      usedWordIds: [...room.usedWordIds, word.id],
      recentCategoryIds: [
        word.categoryId,
        ...room.recentCategoryIds.filter((id) => id !== word.categoryId),
      ].slice(0, 12),
      updatedAt: Date.now(),
    });
    return { roundNumber: round.number };
  },
});

export const view = query({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
    hostToken: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const me = await authorizeSeat(ctx, room._id, args.seatToken);
    const players = await loadPlayers(ctx, room._id);
    const round = room.round;
    const isHost =
      (room.hostPlayerId !== undefined && String(room.hostPlayerId) === String(me._id)) ||
      (typeof args.hostToken === "string" && args.hostToken.trim() === room.hostToken);
    const hotseatPlayers = players.filter(
      (player) => player.controllerSeatToken === me.seatToken,
    );
    const roleFor = (playerId: string) => {
      const role = round?.roles[playerId];
      if (!round || !role || round.phase === "recap") return null;
      if (role === "civilian") {
        return {
          role,
          secret: {
            answer: round.secret.answer,
            category: round.secret.category,
          },
        } as const;
      }
      return {
        role,
        category: round.secret.category,
        hint: round.secret.imposterHint,
        personality: round.secret.hintPersonality,
        strength: round.secret.hintStrength,
        fellowImposterIds: Object.keys(round.roles).filter(
          (id) => id !== playerId && round.roles[id] === "imposter",
        ),
      } as const;
    };
    const privateRole = roleFor(String(me._id));
    const controlledRoles = Object.fromEntries(
      hotseatPlayers.map((player) => [String(player._id), roleFor(String(player._id))]),
    );
    return {
      room: {
        _id: room._id,
        code: room.code,
        phase: room.phase,
        settings: room.settings,
      },
      players: players.map(publicPlayer),
      me: publicPlayer(me),
      round: publicRound(round),
      privateRole,
      controlledRoles,
      isHost,
      hostToken: isHost ? room.hostToken : undefined,
      hotseatPlayerIds: hotseatPlayers.map((player) => String(player._id)),
      messages: await listMessages(ctx, room._id),
    };
  },
});

export const voiceGrant = query({
  args: { roomId: v.id("rooms"), seatToken: v.string() },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const player = await authorizeSeat(ctx, room._id, args.seatToken);
    return {
      ok: true,
      roomName: `imposter-${room.code}`,
      identity: String(player._id),
      name: player.name,
      canPublish:
        player.connection === "remote" &&
        player.voiceMode !== "listen" &&
        room.settings.voiceEnabled !== false,
    };
  },
});

export const revealRole = mutation({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
    onBehalfOf: v.optional(v.id("players")),
  },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const player = await authorizeActor(ctx, room._id, args.seatToken, args.onBehalfOf);
    const round = requireRound(room, "reveal");
    const playerId = String(player._id);
    if (round.revealedBy.includes(playerId)) fail("Role is already ready");
    const players = await loadPlayers(ctx, room._id);
    const revealedBy = [...round.revealedBy, playerId];
    const phase: Phase =
      revealedBy.length === players.length ? "clues" : "reveal";
    await ctx.db.patch(room._id, {
      phase,
      round: { ...round, phase, revealedBy },
      updatedAt: Date.now(),
    });
  },
});

export const submitClue = mutation({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
    clue: v.string(),
    onBehalfOf: v.optional(v.id("players")),
  },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const player = await authorizeActor(ctx, room._id, args.seatToken, args.onBehalfOf);
    const round = requireRound(room, "clues");
    const clue = args.clue.trim().replace(/\s+/gu, " ");
    if (!clue || clue.length > 80) fail("Clue must be 1 to 80 characters");
    const next = withClue(round, String(player._id), clue);
    await ctx.db.patch(room._id, {
      phase: next.phase,
      round: next,
      updatedAt: Date.now(),
    });
  },
});

export const continueClueRound = mutation({
  args: { roomId: v.id("rooms"), seatToken: v.string() },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    await authorizeSeat(ctx, room._id, args.seatToken);
    if (room.phase !== "round-break" || !room.round) return;
    const clueRound = room.round.clueRound ?? 1;
    if (clueRound >= ROUNDS_PER_MATCH) fail("The speaking rounds are already finished");
    const next: RoundState = {
      ...room.round,
      phase: "clues",
      clueRound: clueRound + 1,
      clues: {},
    };
    await ctx.db.patch(room._id, {
      phase: "clues",
      round: next,
      updatedAt: Date.now(),
    });
  },
});

export const castVote = mutation({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
    targetPlayerId: v.id("players"),
    onBehalfOf: v.optional(v.id("players")),
  },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const voter = await authorizeActor(ctx, room._id, args.seatToken, args.onBehalfOf);
    const round = requireRound(room, "vote");
    const voterId = String(voter._id);
    const targetId = String(args.targetPlayerId);
    if (voterId === targetId) fail("Players cannot vote for themselves");
    if (!Object.hasOwn(round.roles, targetId)) fail("Vote target is not in this room");
    if (Object.hasOwn(round.votes, voterId)) fail("Vote was already submitted");
    const players = await loadPlayers(ctx, room._id);
    await persistVoteRound(
      ctx,
      room,
      { ...round, votes: { ...round.votes, [voterId]: targetId } },
      players,
    );
  },
});

export const submitGuess = mutation({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
    guess: v.string(),
    onBehalfOf: v.optional(v.id("players")),
  },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const player = await authorizeActor(ctx, room._id, args.seatToken, args.onBehalfOf);
    const round = requireRound(room, "guess");
    const playerId = String(player._id);
    if (round.roles[playerId] !== "imposter") {
      fail("Only an imposter can submit the team guess");
    }
    if (round.guessUsed) fail("The team guess was already used");
    const guess = args.guess.trim().replace(/\s+/gu, " ");
    if (!guess || guess.length > 100) fail("Guess must be 1 to 100 characters");
    const correct = guessesMatch(guess, round.secret.answer);
    const resolved = completed(
      { ...round, guessUsed: true },
      correct ? "imposters" : "civilians",
      correct ? "correct-guess" : "incorrect-guess",
      guess,
    );
    const players = await loadPlayers(ctx, room._id);
    await ctx.db.patch(room._id, {
      phase: "recap",
      round: resolved,
      updatedAt: Date.now(),
    });
    await markOutcomeSignals(ctx, players, resolved);
  },
});

export const continueAfterVotes = mutation({
  args: { roomId: v.id("rooms"), seatToken: v.string() },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    await authorizeSeat(ctx, room._id, args.seatToken);
    const round = requireRound(room, "vote-reveal");
    const voteResolution = round.voteResolution;
    if (!voteResolution) fail("Votes are not resolved");
    const players = await loadPlayers(ctx, room._id);
    let resolved: RoundState;
    if (voteResolution.tied) {
      resolved = completed(round, "imposters", "vote-tie", null);
    } else if (voteResolution.accusedRole === "civilian") {
      resolved = completed(round, "imposters", "civilian-accused", null);
    } else {
      resolved = { ...round, phase: "guess" };
    }
    await ctx.db.patch(room._id, {
      phase: resolved.phase,
      round: resolved as never,
      updatedAt: Date.now(),
    });
    if (resolved.phase === "recap") await markOutcomeSignals(ctx, players, resolved);
  },
});

export const sendMessage = mutation({
  args: { roomId: v.id("rooms"), seatToken: v.string(), body: v.string() },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const player = await authorizeSeat(ctx, room._id, args.seatToken);
    const body = args.body.trim().replace(/\s+/gu, " ");
    if (!body || body.length > 200) fail("Message must be 1 to 200 characters");
    const latest = await ctx.db
      .query("messages")
      .withIndex("by_room", (q) => q.eq("roomId", room._id))
      .order("desc")
      .take(1);
    if (
      latest[0] &&
      String(latest[0].playerId) === String(player._id) &&
      Date.now() - latest[0].createdAt < 400
    ) {
      fail("Slow down a moment");
    }
    await ctx.db.insert("messages", {
      roomId: room._id,
      playerId: player._id,
      playerName: player.name,
      body,
      createdAt: Date.now(),
    });
    const overflow = await ctx.db
      .query("messages")
      .withIndex("by_room", (q) => q.eq("roomId", room._id))
      .order("desc")
      .take(80);
    await Promise.all(overflow.slice(40).map((message) => ctx.db.delete(message._id)));
  },
});

export const skipDisconnected = mutation({
  args: { roomId: v.id("rooms"), hostToken: v.string() },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    authorizeHost(room, args.hostToken);
    const players = await loadPlayers(ctx, room._id);
    const phase = room.phase as Phase;
    const round = room.round;
    if (!round) return;

    if (phase === "reveal" && round.phase === "reveal") {
      const extra = players
        .filter(
          (player) =>
            !player.connected && !round.revealedBy.includes(String(player._id)),
        )
        .map((player) => String(player._id));
      if (extra.length === 0) return;
      const revealedBy = [...round.revealedBy, ...extra];
      const nextPhase: Phase =
        revealedBy.length === players.length ? "clues" : "reveal";
      await ctx.db.patch(room._id, {
        phase: nextPhase,
        round: { ...round, phase: nextPhase, revealedBy },
        updatedAt: Date.now(),
      });
      return;
    }

    if (phase === "clues" && round.phase === "clues") {
      const expected = round.speakingOrder[Object.keys(round.clues).length];
      const speaker = players.find((player) => String(player._id) === expected);
      if (!speaker || speaker.connected) return;
      const next = withClue(round, String(speaker._id), "(skipped)");
      await ctx.db.patch(room._id, {
        phase: next.phase,
        round: next,
        updatedAt: Date.now(),
      });
      return;
    }

    if (phase === "vote" && round.phase === "vote") {
      await persistVoteRound(ctx, room, round, players);
    }
  },
});

export const requestRematch = mutation({
  args: {
    roomId: v.id("rooms"),
    seatToken: v.string(),
    onBehalfOf: v.optional(v.id("players")),
  },
  handler: async (ctx, args) => {
    const room = await loadRoom(ctx, args.roomId);
    const player = await authorizeActor(ctx, room._id, args.seatToken, args.onBehalfOf);
    const round = requireRound(room, "recap");
    const playerId = String(player._id);
    const rematchRequestedBy = round.rematchRequestedBy.includes(playerId)
      ? round.rematchRequestedBy
      : [...round.rematchRequestedBy, playerId];
    await ctx.db.patch(room._id, {
      round: { ...round, rematchRequestedBy },
      updatedAt: Date.now(),
    });
    const players = await loadPlayers(ctx, room._id);
    return { ready: rematchRequestedBy.length === players.length };
  },
});

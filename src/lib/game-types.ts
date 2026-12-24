import type { HintStrength, OutcomeSignal } from "./rules";

export { MAX_PLAYERS, MIN_PLAYERS } from "./rules";

export type GamePhase =
  | "lobby"
  | "reveal"
  | "clues"
  | "round-break"
  | "vote"
  | "vote-reveal"
  | "guess"
  | "recap";

export type SeatKind = "remote" | "hotseat";
export type Role = "civilian" | "imposter";
export type Difficulty = HintStrength;
export type Winner = "civilians" | "imposters";
export type { HintStrength, OutcomeSignal };

export interface Player {
  id: string;
  reconnectId: string;
  name: string;
  seat: SeatKind;
  connected: boolean;
}

export interface GameContent {
  id: string;
  /** The value civilians see and imposters must guess. */
  answer: string;
  category?: string;
  personality?: string;
  /** Optional content supplied only to civilians. */
  civilianHint?: string;
  /** Optional content supplied only to imposters. */
  imposterHint?: string;
  difficulty?: Difficulty;
}

export interface ContentSelectionContext {
  difficulty: Difficulty;
  playerCount: number;
  imposterCount: number;
  previousContentIds: readonly string[];
}

export type ContentSelector = (
  context: ContentSelectionContext,
) => GameContent;

export interface RandomSource {
  /** Returns an integer in [0, maxExclusive). */
  integer(maxExclusive: number): number;
}

export interface SessionDifficulty {
  current: Difficulty;
  consecutiveEarlyCatches: number;
  consecutiveImposterWins: number;
  playerSignals: Readonly<Record<string, readonly OutcomeSignal[]>>;
}

export interface VoteResolution {
  counts: Readonly<Record<string, number>>;
  accusedPlayerId: string | null;
  tied: boolean;
  accusedRole: Role | null;
}

export type ImposterWinReason =
  | "vote-tie"
  | "civilian-accused"
  | "correct-guess";

export type CivilianWinReason = "incorrect-guess";

export interface RoundResult {
  winner: Winner;
  reason: ImposterWinReason | CivilianWinReason;
  accusedPlayerId: string | null;
  guessedAnswer: string | null;
  correctAnswer: string;
}

export interface RematchState {
  requestedBy: readonly string[];
  ready: boolean;
  round: number;
}

export interface GameState {
  roomId: string;
  phase: GamePhase;
  players: readonly Player[];
  roles: Readonly<Record<string, Role>>;
  speakingOrder: readonly string[];
  revealedBy: readonly string[];
  /** Speaking round within the current game. Voting starts after the last one. */
  clueRound: number;
  clues: Readonly<Record<string, string>>;
  votes: Readonly<Record<string, string>>;
  content: GameContent | null;
  contentHistory: readonly string[];
  voteResolution: VoteResolution | null;
  guessUsed: boolean;
  result: RoundResult | null;
  sessionDifficulty: SessionDifficulty;
  rematch: RematchState;
}

export interface PublicGameView {
  roomId: string;
  phase: GamePhase;
  players: readonly Omit<Player, "reconnectId">[];
  speakingOrder: readonly string[];
  revealedPlayerIds: readonly string[];
  clueRound: number;
  clues: Readonly<Record<string, string>>;
  votedPlayerIds: readonly string[];
  /** Voter id → target id. Hidden until every vote is in. */
  votes: Readonly<Record<string, string>> | null;
  voteResolution: VoteResolution | null;
  /** Present only in recap, when the answer is no longer secret. */
  result: RoundResult | null;
  rematch: RematchState;
}

export interface PrivateRoleView {
  playerId: string;
  role: Role;
  category?: string;
  personality?: string;
  strength?: Difficulty;
  answer?: string;
  hint?: string;
  fellowImposterIds: readonly string[];
}

export interface PlayerGameView extends PublicGameView {
  me: Player;
  role: PrivateRoleView | null;
}

export type GameErrorCode =
  | "invalid-phase"
  | "invalid-player-count"
  | "duplicate-player"
  | "player-not-found"
  | "invalid-name"
  | "already-revealed"
  | "not-your-turn"
  | "already-submitted"
  | "self-vote"
  | "invalid-target"
  | "not-imposter"
  | "guess-already-used"
  | "invalid-content"
  | "invalid-random-source"
  | "invalid-reconnect-id";

export class GameEngineError extends Error {
  readonly code: GameErrorCode;

  constructor(code: GameErrorCode, message: string) {
    super(message);
    this.name = "GameEngineError";
    this.code = code;
  }
}

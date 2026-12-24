export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_IMPOSTERS = 3;
/** Players speak for this many rounds, then vote once. That vote ends the game. */
export const ROUNDS_PER_MATCH = 3;

export type ImposterCountSetting = "auto" | 1 | 2 | 3;
export type HintStrength = "strong" | "balanced" | "indirect";
export type OutcomeSignal = "caught" | "won";
export type HintStrengthMode = "auto" | HintStrength;

/** Stronger hints sit higher: indirect < balanced < strong. */
const STRENGTH_ORDER: readonly HintStrength[] = ["indirect", "balanced", "strong"];

export interface RoomHintStrengthInput {
  readonly mode: HintStrengthMode;
  readonly current: HintStrength;
  readonly imposterSignals: readonly (readonly OutcomeSignal[])[];
}

export interface RoomHintStrengthResult {
  readonly strength: HintStrength;
  readonly adjusted: boolean;
}

function assertPlayerCount(n: number): void {
  if (!Number.isInteger(n) || n < MIN_PLAYERS || n > MAX_PLAYERS) {
    throw new RangeError(
      `Player count must be an integer from ${MIN_PLAYERS} through ${MAX_PLAYERS}`,
    );
  }
}

/** 1 for 3–5 players, 2 for 6–8, 3 for 9–12. */
export function autoImposterCount(n: number): number {
  assertPlayerCount(n);
  if (n <= 5) return 1;
  if (n <= 8) return 2;
  return 3;
}

/**
 * Resolves Auto or a host pick to a legal table size: at least 1, at most 3,
 * and never more Imposters than civilians.
 */
export function resolveImposterCount(
  setting: ImposterCountSetting,
  playerCount: number,
): number {
  const requested =
    setting === "auto" ? autoImposterCount(playerCount) : setting;
  const maxAllowed = Math.min(
    MAX_IMPOSTERS,
    Math.floor(playerCount / 2),
  );
  return Math.max(1, Math.min(requested, maxAllowed));
}

/**
 * Starts balanced. One result never leaves balanced. Two consecutive catches
 * request stronger hints; two consecutive wins request more indirect hints.
 * Otherwise a 2/3 trend across the last three results decides.
 */
export function desiredStrengthFromSignals(
  signals: readonly OutcomeSignal[],
): HintStrength {
  const recentPair = signals.slice(-2);
  if (recentPair.length === 2 && recentPair[0] === recentPair[1]) {
    return recentPair[0] === "caught" ? "strong" : "indirect";
  }

  const recentTriple = signals.slice(-3);
  if (recentTriple.length === 3) {
    let caught = 0;
    for (const signal of recentTriple) {
      if (signal === "caught") caught += 1;
    }
    if (caught >= 2) return "strong";
    if (recentTriple.length - caught >= 2) return "indirect";
  }

  return "balanced";
}

function strengthRank(strength: HintStrength): number {
  return STRENGTH_ORDER.indexOf(strength);
}

/** Move at most one band toward the requested strength. */
export function clampStrengthStep(
  from: HintStrength,
  toward: HintStrength,
): HintStrength {
  const fromRank = strengthRank(from);
  const towardRank = strengthRank(toward);
  if (towardRank > fromRank) return STRENGTH_ORDER[fromRank + 1];
  if (towardRank < fromRank) return STRENGTH_ORDER[fromRank - 1];
  return from;
}

function medianStrength(bands: readonly HintStrength[]): HintStrength {
  if (bands.length === 0) return "balanced";
  const ranks = bands.map(strengthRank).sort((a, b) => a - b);
  const middle = (ranks.length - 1) / 2;
  const averaged =
    (ranks[Math.floor(middle)] + ranks[Math.ceil(middle)]) / 2;
  return STRENGTH_ORDER[Math.round(averaged)];
}

/**
 * Manual bands are returned unchanged. Auto takes the median desired band
 * across Imposters who have at least two results. A short history does not
 * pull the room back to balanced, so a returning table keeps its strength.
 */
export function roomHintStrength(
  input: RoomHintStrengthInput,
): RoomHintStrengthResult {
  if (input.mode !== "auto") {
    return { strength: input.mode, adjusted: false };
  }

  const opinions = input.imposterSignals
    .filter((signals) => signals.length >= 2)
    .map(desiredStrengthFromSignals);
  if (opinions.length === 0) {
    return { strength: input.current, adjusted: false };
  }
  const desired = medianStrength(opinions);
  const strength = clampStrengthStep(input.current, desired);
  return { strength, adjusted: strength !== input.current };
}

export function normalizeGuess(value: string): string {
  return value.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
}

export function guessesMatch(a: string, b: string): boolean {
  return normalizeGuess(a) === normalizeGuess(b);
}

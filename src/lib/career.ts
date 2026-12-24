import { roomHintStrength, type HintStrength, type OutcomeSignal } from "./rules";

export const CAREER_STORAGE_KEY = "imposter-career";
const HINT_MEMORY_KEY = "imposter-hint-memory";
const PLAYED_WORDS_KEY = "imposter-played-words";

export type CareerTitle =
  | "New Face"
  | "Silver Tongue"
  | "Truth Seeker"
  | "Wild Card";

export interface CareerStats {
  games: number;
  imposterWins: number;
  civilianWins: number;
  catches: number;
  steals: number;
  titles: CareerTitle;
}

export interface CareerRoundResult {
  winner: "civilians" | "imposters";
  reason?: string;
}

const EMPTY_CAREER: CareerStats = {
  games: 0,
  imposterWins: 0,
  civilianWins: 0,
  catches: 0,
  steals: 0,
  titles: "New Face",
};

function storage(): Storage | null {
  try {
    const candidate = globalThis.localStorage;
    return candidate ?? null;
  } catch {
    return null;
  }
}

export function careerTitle(stats: Pick<CareerStats, "games" | "imposterWins" | "civilianWins">): CareerTitle {
  if (stats.games < 3) return "New Face";
  if (stats.imposterWins > stats.civilianWins) return "Silver Tongue";
  if (stats.civilianWins > stats.imposterWins) return "Truth Seeker";
  return "Wild Card";
}

function withTitle(stats: Omit<CareerStats, "titles">): CareerStats {
  return { ...stats, titles: careerTitle(stats) };
}

function isCareerStats(value: unknown): value is CareerStats {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.games === "number" &&
    typeof record.imposterWins === "number" &&
    typeof record.civilianWins === "number" &&
    typeof record.catches === "number" &&
    typeof record.steals === "number"
  );
}

export function loadCareer(): CareerStats {
  const raw = storage()?.getItem(CAREER_STORAGE_KEY);
  if (!raw) return { ...EMPTY_CAREER };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isCareerStats(parsed)) return { ...EMPTY_CAREER };
    return withTitle({
      games: parsed.games,
      imposterWins: parsed.imposterWins,
      civilianWins: parsed.civilianWins,
      catches: parsed.catches,
      steals: parsed.steals,
    });
  } catch {
    return { ...EMPTY_CAREER };
  }
}

export interface HintMemory {
  strength: HintStrength;
  signals: OutcomeSignal[];
}

function isHintStrength(value: unknown): value is HintStrength {
  return value === "strong" || value === "balanced" || value === "indirect";
}

function isOutcome(value: unknown): value is OutcomeSignal {
  return value === "caught" || value === "won";
}

/** Strength and recent Imposter results kept on this phone between visits. */
export function loadHintMemory(): HintMemory {
  const raw = storage()?.getItem(HINT_MEMORY_KEY);
  if (!raw) return { strength: "balanced", signals: [] };
  try {
    const parsed = JSON.parse(raw) as { strength?: unknown; signals?: unknown };
    const signals = Array.isArray(parsed.signals)
      ? parsed.signals.filter(isOutcome).slice(-12)
      : [];
    return {
      strength: isHintStrength(parsed.strength) ? parsed.strength : "balanced",
      signals,
    };
  } catch {
    return { strength: "balanced", signals: [] };
  }
}

export function rememberHintGame(input: {
  playedStrength?: string;
  imposterOutcome?: OutcomeSignal;
}): HintMemory {
  const previous = loadHintMemory();
  const played = isHintStrength(input.playedStrength) ? input.playedStrength : previous.strength;
  const signals = input.imposterOutcome
    ? [...previous.signals, input.imposterOutcome].slice(-12)
    : previous.signals;
  const strength = input.imposterOutcome
    ? roomHintStrength({ mode: "auto", current: played, imposterSignals: [signals] }).strength
    : played;
  const next = { strength, signals };
  storage()?.setItem(HINT_MEMORY_KEY, JSON.stringify(next));
  return next;
}

/** Ids of the words dealt on this phone, oldest first, so evenings don't repeat. */
export function loadPlayedWords(): string[] {
  try {
    const parsed: unknown = JSON.parse(storage()?.getItem(PLAYED_WORDS_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function rememberPlayedWord(id: string): void {
  const next = [...loadPlayedWords().filter((other) => other !== id), id].slice(-1000);
  storage()?.setItem(PLAYED_WORDS_KEY, JSON.stringify(next));
}

export function saveCareer(stats: CareerStats): void {
  storage()?.setItem(CAREER_STORAGE_KEY, JSON.stringify(withTitle(stats)));
}

export function recordCareer(result: CareerRoundResult): CareerStats {
  const previous = loadCareer();
  const civiliansWon = result.winner === "civilians";
  const impostersWon = result.winner === "imposters";
  const next = withTitle({
    games: previous.games + 1,
    imposterWins: previous.imposterWins + (impostersWon ? 1 : 0),
    civilianWins: previous.civilianWins + (civiliansWon ? 1 : 0),
    catches: previous.catches + (civiliansWon ? 1 : 0),
    steals:
      previous.steals +
      (impostersWon && result.reason === "correct-guess" ? 1 : 0),
  });
  saveCareer(next);
  return next;
}

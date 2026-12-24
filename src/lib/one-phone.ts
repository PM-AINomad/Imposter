import { getHint, pickFresh, SECRET_WORDS, WORD_PAIRS, type HintSetting } from "./content";
import { imposterCount, type ImposterSetting } from "./rules";

/** The games for one phone. Each is a different way of dealing the secrets. */
export const GAMES = [
  { id: "classic", label: "Classic", line: "The imposter gets a hint instead of the word" },
  { id: "undercover", label: "Undercover", line: "One word is different. Is it yours?" },
  { id: "wild", label: "Wild Card", line: "One imposter, two, none or everyone?" },
] as const;

export type Game = (typeof GAMES)[number]["id"];
export type Twist = "one" | "two" | "none" | "everyone";

export interface Setup {
  players: number;
  game: Game;
  imposters: ImposterSetting;
  hints: HintSetting;
  packs: string[];
}

export interface Deal {
  /** Remembered so the word is not dealt again. */
  id: string;
  game: Game;
  category: string;
  /** What everyone but the imposters sees. */
  word: string;
  /** What each player sees: the word, a hint, or the odd word in Undercover. */
  secrets: string[];
  /** Seat numbers, lowest first. */
  imposters: number[];
  starter: number;
  /** Wild Card only. */
  twist?: Twist;
}

function shuffled<T>(items: readonly T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

/**
 * Usually one imposter, so the strange deals stay a surprise, and the same
 * strange deal never comes twice in a row. Two imposters need five players.
 */
export function pickTwist(players: number, last?: Twist): Twist {
  const odds: [Twist, number][] = [["one", 45], ["two", players >= 5 ? 20 : 0], ["none", 15], ["everyone", 20]];
  const open = odds.filter(([twist]) => twist === "one" || twist !== last);
  let roll = Math.random() * open.reduce((sum, [, weight]) => sum + weight, 0);
  return open.find(([, weight]) => (roll -= weight) < 0)?.[0] ?? "one";
}

export function deal(setup: Setup, played: readonly string[], last?: Twist): Deal {
  const { players, game } = setup;
  const seats = Array.from({ length: players }, (_, seat) => seat);
  const starter = Math.floor(Math.random() * players);
  const seatImposters = (count: number) => shuffled(seats).slice(0, count).sort((a, b) => a - b);

  if (game === "undercover") {
    const pair = pickFresh(WORD_PAIRS, played, setup.packs);
    const [word, odd] = shuffled(pair.words);
    const imposters = seatImposters(imposterCount(setup.imposters, players));
    const secrets = seats.map((seat) => imposters.includes(seat) ? odd : word);
    return { id: pair.id, game, category: pair.category, word, secrets, imposters, starter };
  }

  const secret = pickFresh(SECRET_WORDS, played, setup.packs);
  const twist = game === "wild" ? pickTwist(players, last) : undefined;
  const count = twist ? { one: 1, two: 2, none: 0, everyone: players }[twist] : imposterCount(setup.imposters, players);
  const imposters = seatImposters(count);
  const secrets = seats.map((seat) => imposters.includes(seat) ? getHint(secret, setup.hints) : secret.word);
  return { id: secret.id, game, category: secret.category, word: secret.word, secrets, imposters, starter, twist };
}

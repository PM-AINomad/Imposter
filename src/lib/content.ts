import { PAIR_LIST } from "../data/pairs";
import { WORD_LIST } from "../data/words";

/** Three ways of putting the same hint, all about as close to the word. */
export const HINT_STYLES = ["classic", "storyteller", "sensory"] as const;
export type HintStyle = (typeof HINT_STYLES)[number];
/** "mixed" picks a style at random every game. */
export type HintSetting = HintStyle | "mixed";

export const HINT_OPTIONS: readonly { id: HintSetting; label: string; line: string }[] = [
  { id: "classic", label: "Classic", line: "Something linked to the word" },
  { id: "storyteller", label: "Storyteller", line: "Where or when you’d come across it" },
  { id: "sensory", label: "Sensory", line: "How it looks, sounds, feels or tastes" },
  { id: "mixed", label: "Mixed", line: "A different kind each game" },
];

interface Entry { readonly id: string; readonly category: string }

export interface SecretWord extends Entry {
  readonly word: string;
  readonly hints: Readonly<Record<HintStyle, string>>;
  /** Other names a guess may use, such as "loo" for "Toilet". */
  readonly aliases: readonly string[];
}

/** Two words close enough to be mistaken for each other, for Undercover. */
export interface WordPair extends Entry { readonly words: readonly [string, string] }

function parse<T>(list: string, columns: number, build: (category: string, cells: string[]) => T): T[] {
  let category = "";
  return list.split("\n").filter(Boolean).flatMap((line) => {
    if (line.startsWith("## ")) {
      category = line.slice(3);
      return [];
    }
    const cells = line.split("|");
    if (!category || cells.length < columns || cells.some((cell) => !cell.trim())) throw new Error(`Bad line: ${line}`);
    return [build(category, cells)];
  });
}

export const SECRET_WORDS: readonly SecretWord[] = parse(WORD_LIST, 4, (category, [word, classic, storyteller, sensory, aliases]) => ({
  id: `${category}:${word}`,
  category,
  word,
  hints: { classic, storyteller, sensory },
  aliases: aliases?.split(",").map((alias) => alias.trim()) ?? [],
}));

export const WORD_PAIRS: readonly WordPair[] = parse(PAIR_LIST, 2, (category, [one, other]) => ({
  id: `${category}:${one}/${other}`,
  category,
  words: [one, other] as const,
}));

/** Word packs, in list order. */
export const WORD_PACKS: readonly string[] = [...new Set(SECRET_WORDS.map((word) => word.category))];

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

/**
 * Picks something unplayed from the chosen packs (all of them if none are
 * chosen), resting the last three categories. When the packs run out it starts
 * again with whatever was played longest ago.
 */
export function pickFresh<T extends Entry>(entries: readonly T[], played: readonly string[], packs: readonly string[]): T {
  const chosen = entries.filter((entry) => packs.includes(entry.category));
  const pool = chosen.length > 0 ? chosen : entries;
  const lastPlayed = new Map(played.map((id, index) => [id, index]));
  const unplayed = pool.filter((entry) => !lastPlayed.has(entry.id));
  const available = unplayed.length > 0
    ? unplayed
    : [...pool].sort((a, b) => lastPlayed.get(a.id)! - lastPlayed.get(b.id)!).slice(0, Math.ceil(pool.length / 2));
  const resting = played.slice(-3).map((id) => id.split(":")[0]);
  const rested = available.filter((entry) => !resting.includes(entry.category));
  return pick(rested.length > 0 ? rested : available);
}

export function getHint(word: SecretWord, setting: HintSetting): string {
  return word.hints[setting === "mixed" ? pick(HINT_STYLES) : setting];
}

/** Lower case letters and digits only, without "a", "an" or "the" in front. */
const plain = (value: string) =>
  value.normalize("NFKD").toLowerCase().replace(/^\s*(?:the|an|a)\s+/u, "").replace(/[^a-z0-9]/gu, "");

/** A name and the ways it could be written as a plural. */
const forms = (name: string) => [name, `${name}s`, `${name}es`, name.replace(/y$/u, "ies")];

/** Forgives case, spacing, plurals and other names for the same thing. */
export function guessIsRight(guess: string, answer: string): boolean {
  const attempt = plain(guess);
  if (!attempt) return false;
  const aliases = SECRET_WORDS.find((entry) => entry.word === answer)?.aliases ?? [];
  return [answer, ...aliases].map(plain).some((target) => forms(target).includes(attempt) || forms(attempt).includes(target));
}

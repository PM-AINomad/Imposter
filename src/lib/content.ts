import { WORD_LIST } from "../data/words";
import type { ChooseWordOptions, HintStrength, SecretWord } from "./content-types";

const slug = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/gu, "-").replace(/^-|-$/gu, "");

function parse(list: string): SecretWord[] {
  const words: SecretWord[] = [];
  let category = "";
  for (const line of list.split("\n").map((row) => row.trim()).filter(Boolean)) {
    if (line.startsWith("## ")) {
      category = line.slice(3);
      continue;
    }
    const [word, strong, balanced, indirect, aliases = ""] = line.split("|");
    if (!category || !word || !strong || !balanced || !indirect) throw new Error(`Bad word line: ${line}`);
    words.push({
      id: `${slug(category)}:${slug(word)}`,
      word,
      categoryId: slug(category),
      category,
      hints: { strong, balanced, indirect },
      aliases: aliases.split(",").map((alias) => alias.trim()).filter(Boolean),
    });
  }
  return words;
}

export const SECRET_WORDS: readonly SecretWord[] = parse(WORD_LIST);

/** Word packs, in list order. */
export const CONTENT_GROUPS: readonly string[] = [...new Set(SECRET_WORDS.map((word) => word.category))];

/** Stable 32-bit FNV-1a hash; deliberately independent of runtime randomness. */
function contentHash(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  // FNV barely moves the low bits for similar seeds, so mix before the modulo.
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b);
  return (hash ^ (hash >>> 16)) >>> 0;
}

/**
 * Deals an unused word from the chosen packs. When a pack runs out it starts
 * again with the words played longest ago, and never leaves the chosen packs.
 */
export function chooseNonRepeatingWord(options: ChooseWordOptions): SecretWord {
  const groups = new Set(options.groups ?? []);
  const inPacks = SECRET_WORDS.filter((word) => groups.has(word.category));
  const packs = inPacks.length > 0 ? inPacks : SECRET_WORDS;

  const used = options.excludeWords ?? [];
  const lastPlayed = new Map(used.map((id, index) => [id, index]));
  const fresh = packs.filter((word) => !lastPlayed.has(word.id));
  const available = fresh.length > 0
    ? fresh
    : [...packs]
        .sort((a, b) => lastPlayed.get(a.id)! - lastPlayed.get(b.id)!)
        .slice(0, Math.ceil(packs.length / 2));

  const resting = new Set(options.recentCategories ?? []);
  const rested = available.filter((word) => !resting.has(word.categoryId));
  const pool = rested.length > 0 ? rested : available;
  return pool[contentHash(`${options.seed}|word`) % pool.length];
}

export function getHint(word: SecretWord, strength: HintStrength): string {
  return word.hints[strength];
}

/** Lower case letters and digits only, without "a", "an" or "the" in front. */
function plain(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/^\s*(?:the|an|a)\s+/u, "")
    .replace(/[^a-z0-9]/gu, "");
}

/** A name and the ways it could be written as a plural. */
const forms = (name: string) => [name, `${name}s`, `${name}es`, name.replace(/y$/u, "ies")];

/** Forgives case, spacing, plurals and other names for the same thing. */
export function guessIsRight(guess: string, answer: string): boolean {
  const attempt = plain(guess);
  if (!attempt) return false;
  const word = SECRET_WORDS.find((entry) => entry.word === answer);
  return [answer, ...(word?.aliases ?? [])].some((name) => {
    const target = plain(name);
    return forms(target).includes(attempt) || forms(attempt).includes(target);
  });
}

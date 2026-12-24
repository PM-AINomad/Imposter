import packedCatalog from "../data/content-catalog.json";

import {
  HINT_STRENGTHS,
  HINT_STYLES,
  type ChooseWordOptions,
  type ContentCategory,
  type ContentValidationIssue,
  type ContentValidationReport,
  type HintRequest,
  type HintStyle,
  type HintStyleSelection,
  type SecretWord,
} from "./content-types";

const STYLE_COUNT = HINT_STYLES.length;
const TOKEN = /^[\p{L}\p{N}]+(?:[-'][\p{L}\p{N}]+)*$/u;

function freeze<T>(values: readonly T[]): readonly T[] {
  return Object.freeze([...values]);
}

function freezeRecord<T extends object>(value: T): Readonly<T> {
  return Object.freeze(value);
}

function parseCategory(row: string): ContentCategory {
  const [id, name, group, qualifierText, subjectText, cueText, extra] = row.split("|");
  if (extra !== undefined || !id || !name || !group || !qualifierText || !subjectText || !cueText) {
    throw new Error(`Invalid packed content row: ${row}`);
  }

  const cueValues = cueText.split(",");
  if (cueValues.length !== STYLE_COUNT) {
    throw new Error(`Category "${id}" must define ${STYLE_COUNT} personality cues.`);
  }

  const cues = Object.fromEntries(
    HINT_STYLES.map((style, index) => [style, cueValues[index]]),
  ) as Record<HintStyle, string>;

  return freezeRecord({
    id,
    name,
    group,
    qualifiers: freeze(qualifierText.split(",")),
    subjects: freeze(subjectText.split(",")),
    cues: freezeRecord(cues),
  });
}

/** Frozen source categories. Each 5×5 neighborhood expands to 25 secret entries. */
export const CONTENT_CATEGORIES: readonly ContentCategory[] = freeze(packedCatalog.map(parseCategory));

/** Unique category groups in first-seen catalog order. */
export const CONTENT_GROUPS: readonly string[] = freeze([
  ...new Set(CONTENT_CATEGORIES.map((category) => category.group)),
]);

function wordId(categoryId: string, qualifier: string, subject: string): string {
  return `${categoryId}:${slug(qualifier)}-${slug(subject)}`;
}

function slug(value: string): string {
  return value
    .normalize("NFKD")
    .toLocaleLowerCase("en-US")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

/** The deterministic expansion of the compact catalog (currently exactly 3,000 entries). */
export const SECRET_WORDS: readonly SecretWord[] = freeze(
  CONTENT_CATEGORIES.flatMap((category) =>
    category.qualifiers.flatMap((qualifier) =>
      category.subjects.map((subject) =>
        freezeRecord({
          id: wordId(category.id, qualifier, subject),
          word: `${qualifier} ${subject}`,
          categoryId: category.id,
          category: category.name,
          group: category.group,
        }),
      ),
    ),
  ),
);

const CATEGORY_BY_ID = new Map(CONTENT_CATEGORIES.map((category) => [category.id, category]));
const WORD_BY_KEY = new Map<string, SecretWord>();
for (const word of SECRET_WORDS) {
  WORD_BY_KEY.set(word.id.toLocaleLowerCase("en-US"), word);
  if (!WORD_BY_KEY.has(word.word.toLocaleLowerCase("en-US"))) {
    WORD_BY_KEY.set(word.word.toLocaleLowerCase("en-US"), word);
  }
}

/** Stable 32-bit FNV-1a hash; deliberately independent of runtime randomness. */
export function contentHash(value: string | number): number {
  const text = String(value);
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Resolves Mixed to one of the six personalities, reproducibly for a word and seed. */
export function selectHintStyle(
  style: HintStyleSelection,
  wordOrKey: SecretWord | string,
  seed: string | number = 0,
): HintStyle {
  if (style !== "mixed") return style;
  const key = typeof wordOrKey === "string" ? wordOrKey : wordOrKey.id;
  return HINT_STYLES[contentHash(`${key}|${seed}|mixed`) % STYLE_COUNT];
}

/**
 * Selects without replacement and avoids the requested recent category window.
 * Group and category filters relax automatically when they would empty the pool.
 */
export function chooseNonRepeatingWord(options: ChooseWordOptions): SecretWord | null {
  const excluded = new Set(
    (options.excludeWords ?? []).flatMap((value) => {
      const normalized = value.toLocaleLowerCase("en-US");
      const resolved = WORD_BY_KEY.get(normalized);
      return resolved ? [normalized, resolved.id.toLocaleLowerCase("en-US"), resolved.word.toLocaleLowerCase("en-US")] : [normalized];
    }),
  );
  const remaining = SECRET_WORDS.filter(
    (word) =>
      !excluded.has(word.id.toLocaleLowerCase("en-US")) &&
      !excluded.has(word.word.toLocaleLowerCase("en-US")),
  );
  if (remaining.length === 0) return null;

  const requestedGroups = new Set(
    (options.groups ?? []).map((group) => group.toLocaleLowerCase("en-US")),
  );
  const grouped =
    requestedGroups.size === 0
      ? remaining
      : remaining.filter((word) => requestedGroups.has(word.group.toLocaleLowerCase("en-US")));
  const available = grouped.length > 0 ? grouped : remaining;

  const recent = options.recentCategories ?? [];
  const cooldown = Math.max(0, Math.min(recent.length, options.categoryCooldown ?? recent.length));
  const blockedCategories = new Set(
    recent.slice(0, cooldown).flatMap((value) => {
      const normalized = value.toLocaleLowerCase("en-US");
      const byName = CONTENT_CATEGORIES.find(
        (category) => category.name.toLocaleLowerCase("en-US") === normalized,
      );
      return byName ? [normalized, byName.id.toLocaleLowerCase("en-US")] : [normalized];
    }),
  );
  const cooled = available.filter(
    (word) =>
      !blockedCategories.has(word.categoryId.toLocaleLowerCase("en-US")) &&
      !blockedCategories.has(word.category.toLocaleLowerCase("en-US")),
  );
  const pool = cooled.length > 0 ? cooled : available;
  return pool[contentHash(`${options.seed}|${pool.length}|word`) % pool.length];
}

interface HintNeighborhood {
  readonly close: string;
  readonly otherClose: string;
  readonly far: string;
  readonly otherFar: string;
}

/** Neighbors on the category ring, then the words opposite the secret. */
export function hintNeighborhood(subjects: readonly string[], subject: string): HintNeighborhood {
  const index = subjects.indexOf(subject);
  if (index < 0) throw new Error(`Subject "${subject}" is not in its category.`);
  const count = subjects.length;
  if (count < 5) throw new Error(`Category for "${subject}" needs 5 subjects.`);
  const at = (step: number) => subjects[(index + step) % count];
  return {
    close: at(1),
    otherClose: at(count - 1),
    far: at(2),
    otherFar: at(count - 2),
  };
}

function styleCue(
  cues: Readonly<Record<HintStyle, string>>,
  style: HintStyle,
  subject: string,
  fallback: string,
): string {
  const cue = cues[style];
  return cue && cue !== subject ? cue : fallback;
}

/**
 * Every hint stays inside the secret's category.
 * Strong is the most usable rung for that personality. Indirect is the hardest.
 * The rung never wraps back to an easier word.
 */
export function getHint(request: HintRequest): string {
  const word = resolveWord(request.word);
  const style = selectHintStyle(request.style, word, request.seed ?? 0);
  const category = CATEGORY_BY_ID.get(word.categoryId);
  if (!category) throw new Error(`Unknown category "${word.categoryId}".`);

  const subject = word.word.slice(word.word.indexOf(" ") + 1);
  const { close, otherClose, far, otherFar } = hintNeighborhood(category.subjects, subject);
  const cue = (fallback: string) => styleCue(category.cues, style, subject, fallback);
  const ladder: Record<HintStyle, Record<(typeof HINT_STRENGTHS)[number], string>> = {
    classic: { strong: close, balanced: otherClose, indirect: far },
    detective: { strong: otherClose, balanced: far, indirect: otherFar },
    sensory: { strong: close, balanced: far, indirect: cue(otherFar) },
    storyteller: { strong: otherClose, balanced: otherFar, indirect: cue(far) },
    chaotic: { strong: far, balanced: otherFar, indirect: cue(far) },
    cryptic: { strong: far, balanced: otherFar, indirect: cue(otherFar) },
  };
  const hint = ladder[style][request.strength];
  if (hint === subject) throw new Error(`Hint for "${word.word}" repeated the secret.`);
  return hint;
}

export function resolveWord(value: SecretWord | string): SecretWord {
  if (typeof value !== "string") {
    const canonical = WORD_BY_KEY.get(value.id.toLocaleLowerCase("en-US"));
    if (canonical) return canonical;
    throw new Error(`Unknown secret word "${value.id}".`);
  }
  const word = WORD_BY_KEY.get(value.toLocaleLowerCase("en-US"));
  if (!word) throw new Error(`Unknown secret word "${value}".`);
  return word;
}

/** Performs structural and exhaustive generated-hint validation. */
export function validateContent(): ContentValidationReport {
  const issues: ContentValidationIssue[] = [];
  const categoryIds = new Set<string>();
  const wordIds = new Set<string>();

  for (const category of CONTENT_CATEGORIES) {
    if (categoryIds.has(category.id)) {
      issues.push({ code: "duplicate-category", message: `Duplicate category id "${category.id}".`, categoryId: category.id });
    }
    categoryIds.add(category.id);
    if (category.qualifiers.length !== 5 || category.subjects.length !== 5) {
      issues.push({ code: "neighborhood-size", message: "Categories must have exactly 5 qualifiers and 5 subjects.", categoryId: category.id });
    }
    for (const style of HINT_STYLES) {
      if (!TOKEN.test(category.cues[style] ?? "")) {
        issues.push({ code: "invalid-cue", message: `${style} cue must be one token.`, categoryId: category.id });
      }
    }
  }

  for (const word of SECRET_WORDS) {
    if (wordIds.has(word.id)) {
      issues.push({ code: "duplicate-word-id", message: `Duplicate word id "${word.id}".`, wordId: word.id });
    }
    wordIds.add(word.id);
    for (const style of HINT_STYLES) {
      for (const strength of HINT_STRENGTHS) {
        const first = getHint({ word, style, strength });
        const second = getHint({ word, style, strength });
        const subject = word.word.slice(word.word.indexOf(" ") + 1);
        if (first === subject) {
          issues.push({ code: "hint-is-secret", message: `${style}/${strength} repeated the secret.`, wordId: word.id });
        }
        if (!TOKEN.test(first)) {
          issues.push({ code: "invalid-hint", message: `Hint "${first}" is not one token.`, wordId: word.id });
        } else if (first !== second) {
          issues.push({ code: "unstable-hint", message: `${style}/${strength} hint changed.`, wordId: word.id });
        }
      }
    }
  }

  if (CONTENT_CATEGORIES.length < 100) {
    issues.push({ code: "category-count", message: "Catalog must contain at least 100 categories." });
  }
  if (SECRET_WORDS.length < 2_500) {
    issues.push({ code: "word-count", message: "Catalog must contain at least 2,500 words." });
  }

  return freezeRecord({
    valid: issues.length === 0,
    categoryCount: CONTENT_CATEGORIES.length,
    wordCount: SECRET_WORDS.length,
    issues: freeze(issues),
  });
}

export type {
  ChooseWordOptions,
  ContentCategory,
  ContentValidationReport,
  HintRequest,
  HintStrength,
  HintStyle,
  HintStyleSelection,
  SecretWord,
} from "./content-types";

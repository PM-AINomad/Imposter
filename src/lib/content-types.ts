export const HINT_STRENGTHS = ["strong", "balanced", "indirect"] as const;

/** Close, medium and vague. The names are stored in rooms and on phones. */
export type HintStrength = (typeof HINT_STRENGTHS)[number];

export interface SecretWord {
  readonly id: string;
  readonly word: string;
  readonly categoryId: string;
  readonly category: string;
  /** One hand-written hint per strength. */
  readonly hints: Readonly<Record<HintStrength, string>>;
  /** Other names a guess may use, such as "loo" for "Toilet". */
  readonly aliases: readonly string[];
}

export interface ChooseWordOptions {
  /** Any string or integer gives a reproducible choice. */
  readonly seed: string | number;
  /** Word ids that should not repeat, oldest first. */
  readonly excludeWords?: readonly string[];
  /** Category ids to rest, so two games in a row feel different. */
  readonly recentCategories?: readonly string[];
  /** Category names to deal from. Empty means all of them. */
  readonly groups?: readonly string[];
}

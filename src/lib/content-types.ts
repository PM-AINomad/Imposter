export const HINT_STYLES = [
  "classic",
  "detective",
  "sensory",
  "storyteller",
  "chaotic",
  "cryptic",
] as const;

export const HINT_STRENGTHS = ["strong", "balanced", "indirect"] as const;

export type HintStyle = (typeof HINT_STYLES)[number];
export type HintStyleSelection = HintStyle | "mixed";
export type HintStrength = (typeof HINT_STRENGTHS)[number];

export interface ContentCategory {
  readonly id: string;
  readonly name: string;
  readonly group: string;
  readonly qualifiers: readonly string[];
  readonly subjects: readonly string[];
  /** One category-specific, single-token cue per hint personality. */
  readonly cues: Readonly<Record<HintStyle, string>>;
}

export interface SecretWord {
  readonly id: string;
  readonly word: string;
  readonly categoryId: string;
  readonly category: string;
  readonly group: string;
}

export interface ChooseWordOptions {
  /** Any string or integer gives a reproducible choice. */
  readonly seed: string | number;
  /** Word ids or display values that must not repeat. */
  readonly excludeWords?: readonly string[];
  /** Most-recent category ids or names, newest first. */
  readonly recentCategories?: readonly string[];
  /** Number of recent category entries to avoid. Defaults to all supplied. */
  readonly categoryCooldown?: number;
  /** Category groups to deal from. Ignored when the filter would empty the pool. */
  readonly groups?: readonly string[];
}

export interface HintRequest {
  readonly word: SecretWord | string;
  readonly style: HintStyleSelection;
  readonly strength: HintStrength;
  /** Used only to make Mixed selection reproducible across rounds. */
  readonly seed?: string | number;
}

export interface ContentValidationIssue {
  readonly code: string;
  readonly message: string;
  readonly categoryId?: string;
  readonly wordId?: string;
}

export interface ContentValidationReport {
  readonly valid: boolean;
  readonly categoryCount: number;
  readonly wordCount: number;
  readonly issues: readonly ContentValidationIssue[];
}

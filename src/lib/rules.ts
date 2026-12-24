export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
/** Everyone speaks this many times, then the table votes once. */
export const ROUNDS_PER_GAME = 3;

export type ImposterSetting = "auto" | 1 | 2 | 3;

/**
 * How many imposters to deal. Auto gives 1 for up to 5 players, 2 for up to 8
 * and 3 above that. A host's pick never makes them more than half the table.
 */
export function imposterCount(setting: ImposterSetting, players: number): number {
  const wanted = setting === "auto" ? (players <= 5 ? 1 : players <= 8 ? 2 : 3) : setting;
  return Math.max(1, Math.min(wanted, Math.floor(players / 2)));
}

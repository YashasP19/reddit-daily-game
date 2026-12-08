export const MAX_TRIES = 5;
export const ITEM_COUNT = 5;

export type RevealItem = {
  label: string;
  value: string;
};

export type Guess = {
  /** Display-position ids in the order the player proposed. */
  order: string[];
  /** For each slot, whether the item there was right. */
  correct: boolean[];
};

export type Community = {
  played: number;
  solved: number;
  /** Players who solved in exactly n tries (index 0 = 1 try). */
  dist: number[];
  failed: number;
  /** Item players most often misplaced on their first try. */
  trickiest: { label: string; pct: number } | null;
};

export type StreakInfo = { count: number; best: number };

export type StateResponse = {
  day: number;
  prompt: string;
  /** Short hint on which end is which, e.g. "tallest → shortest". */
  axis: [string, string];
  /** Items in their starting (shuffled) order; id is opaque. */
  items: { id: string; label: string }[];
  guesses: Guess[];
  done: boolean;
  won: boolean;
  streak: StreakInfo;
  username: string;
  /** Only present once the puzzle is finished. */
  reveal?: RevealItem[];
  community?: Community;
};

export type GuessResponse = StateResponse;

export type ApiError = { status: 'error'; message: string };

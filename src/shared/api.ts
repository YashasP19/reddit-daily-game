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

export const CROWD_MIN_VOTES = 5;

export type CrowdCheck = {
  /** Players whose first (gut) guess is in the crowd. */
  sampleSize: number;
  minVotes: number;
  /** False until enough players have guessed; then no verdict is shown. */
  ready: boolean;
  /** True once the day is over and the crowd is frozen. */
  final: boolean;
  /** Slots you got right on your very first guess. */
  yourGut: number;
  /** Slots the crowd's combined gut ranking got right (null if not ready). */
  crowdGut: number | null;
  verdict: 'beat' | 'tied' | 'lost' | null;
  /** Where the crowd put each item, by label (null if not ready). */
  crowdRank: Record<string, number> | null;
  /** The crowd's biggest mistake (null if not ready or it was perfect). */
  blunder: { label: string; crowd: number; truth: number } | null;
  beats: { total: number; streak: number };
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
  crowdCheck?: CrowdCheck;
  /** Ready-to-post, spoiler-tagged result text. Only once finished. */
  share?: string;
  /** True once this player's result has been posted to the thread. */
  shared?: boolean;
};

export type GuessResponse = StateResponse;

export type ApiError = { status: 'error'; message: string };


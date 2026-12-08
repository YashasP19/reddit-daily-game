/**
 * Pure helpers for the Crowd Check. No Devvit imports so they can be unit-tested
 * with plain node. A "ranking" is a list of item indices, best first. Item index
 * i is the item whose TRUE position is i, so the true ranking is [0,1,2,3,4].
 */

export const N = 5;

export const isRanking = (r: unknown, n = N): r is number[] =>
  Array.isArray(r) &&
  r.length === n &&
  new Set(r).size === n &&
  r.every((v) => Number.isInteger(v) && v >= 0 && v < n);

/** Borda count; ties go to the lower index (the truth) so results are deterministic. */
export const bordaOrder = (votes: number[][], n = N): number[] => {
  const pts = Array.from({ length: n }, () => 0);
  for (const v of votes) {
    v.forEach((item, i) => {
      pts[item] = (pts[item] ?? 0) + (n - 1 - i);
    });
  }
  return Array.from({ length: n }, (_, i) => i).sort(
    (a, b) => (pts[b] ?? 0) - (pts[a] ?? 0) || a - b
  );
};

/** Number of slots where the ranking matches the truth. */
export const correctCount = (ranking: number[]): number =>
  ranking.filter((item, slot) => item === slot).length;

/** The item the ranking misplaced the most (ties: nearer the top of the truth). */
export const biggestMiss = (
  ranking: number[]
): { item: number; crowd: number; truth: number } | null => {
  let best: { item: number; crowd: number; truth: number; gap: number } | null =
    null;
  ranking.forEach((item, slot) => {
    const gap = Math.abs(slot - item);
    if (gap > 0 && (!best || gap > best.gap || (gap === best.gap && item < best.item))) {
      best = { item, crowd: slot + 1, truth: item + 1, gap };
    }
  });
  const b = best as { item: number; crowd: number; truth: number } | null;
  return b ? { item: b.item, crowd: b.crowd, truth: b.truth } : null;
};

/**
 * Pure scoring helpers for Crowd Knows. No Devvit imports so they can be
 * unit-tested with plain node. A "ranking" is a list of item indices, best first.
 * Item indices are canonical: a lower index = higher in the provisional order.
 */

export const N = 5;

const positions = (ranking: number[]): number[] => {
  const pos: number[] = [];
  ranking.forEach((item, i) => {
    pos[item] = i;
  });
  return pos;
};

export const isRanking = (r: unknown, n = N): r is number[] =>
  Array.isArray(r) &&
  r.length === n &&
  new Set(r).size === n &&
  r.every((v) => Number.isInteger(v) && v >= 0 && v < n);

/** Borda count; ties go to the lower canonical index so results are deterministic. */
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

/** Normalised Spearman footrule similarity, 0..100. */
export const similarity = (mine: number[], crowd: number[], n = N): number => {
  const a = positions(mine);
  const b = positions(crowd);
  let d = 0;
  for (let i = 0; i < n; i++) d += Math.abs((a[i] ?? 0) - (b[i] ?? 0));
  const max = Math.floor((n * n) / 2);
  return Math.round(100 * (1 - d / max));
};

/** How closely you placed the crowd's two least-loved items, 0..100. */
export const contrarian = (
  mine: number[],
  crowd: number[],
  n = N
): { score: number; items: number[] } => {
  const a = positions(mine);
  const b = positions(crowd);
  const bottom = crowd.slice(-2);
  let total = 0;
  for (const item of bottom) {
    total += 1 - Math.abs((a[item] ?? 0) - (b[item] ?? 0)) / (n - 1);
  }
  return { score: Math.round((100 * total) / bottom.length), items: bottom };
};

/** Item you and the crowd disagree on most (ties: higher in the crowd order). */
export const biggestDisagreement = (
  mine: number[],
  crowd: number[]
): { item: number; yours: number; crowd: number } | null => {
  const a = positions(mine);
  const b = positions(crowd);
  let best: { item: number; yours: number; crowd: number; gap: number } | null =
    null;
  for (const item of crowd) {
    const gap = Math.abs((a[item] ?? 0) - (b[item] ?? 0));
    if (gap > 0 && (!best || gap > best.gap)) {
      best = { item, yours: (a[item] ?? 0) + 1, crowd: (b[item] ?? 0) + 1, gap };
    }
  }
  return best ? { item: best.item, yours: best.yours, crowd: best.crowd } : null;
};

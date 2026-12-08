import { context, redis, reddit } from '@devvit/web/server';
import {
  ITEM_COUNT,
  MAX_TRIES,
  type Community,
  type Guess,
  type StateResponse,
  type StreakInfo,
} from '../../shared/api';
import { PUZZLES, type Puzzle } from './puzzles';

/** Puzzle #1 goes live on this UTC date. */
const EPOCH = Date.UTC(2026, 11, 9);
const DAY_MS = 86_400_000;

export const todayNumber = (): number =>
  Math.max(1, Math.floor((Date.now() - EPOCH) / DAY_MS) + 1);

const puzzleFor = (day: number): Puzzle => {
  const p = PUZZLES[(day - 1) % PUZZLES.length];
  if (!p) throw new Error('no puzzles');
  return p;
};

/** Deterministic PRNG so every player sees the same starting order. */
const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** Seeded permutation of 0..n-1 that is never (mostly) already sorted. */
export const seededOrder = (n: number, seed: number): number[] => {
  const rand = mulberry32(seed);
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [idx[i], idx[j]] = [idx[j]!, idx[i]!];
  }
  // Avoid a start with too many items already in place.
  const fixed = idx.filter((v, i) => v === i).length;
  if (fixed > 1) idx.reverse();
  return idx;
};

/** order[displayPos] = index of the item in true order. */
const displayOrder = (day: number): number[] =>
  seededOrder(ITEM_COUNT, day * 7919 + 13);

export const postDay = async (postId: string | undefined): Promise<number> => {
  if (postId) {
    const stored = await redis.get(`post:${postId}:day`);
    if (stored) return parseInt(stored, 10);
  }
  return todayNumber();
};

type Progress = { guesses: Guess[]; done: boolean; won: boolean };

const progressKey = (day: number, userId: string) => `p:${day}:${userId}`;
const statsKey = (day: number) => `stats:${day}`;
const missKey = (day: number) => `miss:${day}`;
const streakKey = (userId: string) => `streak:${userId}`;

const readProgress = async (
  day: number,
  userId: string
): Promise<Progress> => {
  const raw = await redis.get(progressKey(day, userId));
  if (!raw) return { guesses: [], done: false, won: false };
  return JSON.parse(raw) as Progress;
};

const readStreak = async (userId: string): Promise<StreakInfo & { last: number }> => {
  const raw = await redis.get(streakKey(userId));
  if (!raw) return { count: 0, best: 0, last: 0 };
  return JSON.parse(raw) as StreakInfo & { last: number };
};

const readCommunity = async (day: number): Promise<Community> => {
  const [stats, miss] = await Promise.all([
    redis.hGetAll(statsKey(day)),
    redis.hGetAll(missKey(day)),
  ]);
  const n = (k: string) => parseInt(stats[k] ?? '0', 10) || 0;
  const first = n('first');
  let trickiest: Community['trickiest'] = null;
  const puzzle = puzzleFor(day);
  let bestIdx = -1;
  let bestCount = 0;
  for (const [k, v] of Object.entries(miss)) {
    const c = parseInt(v, 10) || 0;
    if (c > bestCount) {
      bestCount = c;
      bestIdx = parseInt(k, 10);
    }
  }
  const item = puzzle.items[bestIdx];
  if (item && first > 0) {
    trickiest = {
      label: item.label,
      pct: Math.round((bestCount / first) * 100),
    };
  }
  return {
    played: n('played'),
    solved: n('solved'),
    failed: n('failed'),
    dist: Array.from({ length: MAX_TRIES }, (_, i) => n(`t${i + 1}`)),
    trickiest,
  };
};

export const buildState = async (
  day: number,
  userId: string
): Promise<StateResponse> => {
  const puzzle = puzzleFor(day);
  const order = displayOrder(day);
  const [progress, streak, username] = await Promise.all([
    readProgress(day, userId),
    readStreak(userId),
    reddit.getCurrentUsername(),
  ]);
  const state: StateResponse = {
    day,
    prompt: puzzle.prompt,
    axis: puzzle.axis,
    items: order.map((itemIdx, displayPos) => ({
      id: String(displayPos),
      label: puzzle.items[itemIdx]?.label ?? '?',
    })),
    guesses: progress.guesses,
    done: progress.done,
    won: progress.won,
    streak: { count: streak.count, best: streak.best },
    username: username ?? 'player',
  };
  if (progress.done) {
    state.reveal = puzzle.items;
    state.community = await readCommunity(day);
  }
  return state;
};

export const submitGuess = async (
  day: number,
  userId: string,
  proposed: unknown
): Promise<StateResponse> => {
  const puzzle = puzzleFor(day);
  const order = displayOrder(day);
  const valid =
    Array.isArray(proposed) &&
    proposed.length === ITEM_COUNT &&
    new Set(proposed).size === ITEM_COUNT &&
    proposed.every((p) => typeof p === 'string' && order[Number(p)] !== undefined);
  if (!valid) throw new Error('Invalid guess');
  const ids = proposed as string[];

  const progress = await readProgress(day, userId);
  if (progress.done) return buildState(day, userId);

  const correct = ids.map((id, slot) => order[Number(id)] === slot);
  progress.guesses.push({ order: ids, correct });
  const won = correct.every(Boolean);
  const tries = progress.guesses.length;
  progress.won = won;
  progress.done = won || tries >= MAX_TRIES;
  await redis.set(progressKey(day, userId), JSON.stringify(progress));

  if (tries === 1) {
    await redis.hIncrBy(statsKey(day), 'first', 1);
    await Promise.all(
      ids.map((id, slot) =>
        correct[slot]
          ? Promise.resolve(0)
          : redis.hIncrBy(missKey(day), String(order[Number(id)]), 1)
      )
    );
  }

  if (progress.done) {
    await redis.hIncrBy(statsKey(day), 'played', 1);
    if (won) {
      await redis.hIncrBy(statsKey(day), 'solved', 1);
      await redis.hIncrBy(statsKey(day), `t${tries}`, 1);
    } else {
      await redis.hIncrBy(statsKey(day), 'failed', 1);
    }
    const s = await readStreak(userId);
    if (won) {
      const count = s.last === day - 1 ? s.count + 1 : s.last === day ? s.count : 1;
      await redis.set(
        streakKey(userId),
        JSON.stringify({ count, best: Math.max(s.best, count), last: day })
      );
    } else if (s.last !== day) {
      await redis.set(
        streakKey(userId),
        JSON.stringify({ count: 0, best: s.best, last: day })
      );
    }
  }
  void puzzle;
  return buildState(day, userId);
};

export const createDailyPost = async (day = todayNumber()) => {
  const puzzle = puzzleFor(day);
  const post = await reddit.submitCustomPost({
    title: `Pecking Order #${day}: ${puzzle.prompt}, ${puzzle.axis[0]} to ${puzzle.axis[1]}`,
    subredditName: context.subredditName,
  });
  await redis.set(`post:${post.id}:day`, String(day));
  return post;
};

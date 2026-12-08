import { context, redis, reddit } from '@devvit/web/server';
import {
  CROWD_MIN_VOTES,
  ITEM_COUNT,
  MAX_TRIES,
  type CrowdCheck,
  type Guess,
  type StateResponse,
  type StreakInfo,
} from '../../shared/api';
import {
  biggestMiss,
  bordaOrder,
  correctCount,
  isRanking,
} from './crowdScoring';
import { PUZZLES, type Puzzle } from './puzzles';
import { buildShare } from './share';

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
const gutKey = (day: number) => `gut:${day}`;
const gutFinalKey = (day: number) => `gut:${day}:final`;
const beatKey = (userId: string) => `beats:${userId}`;
const sharedKey = (day: number) => `shared:${day}`;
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

type Crowd = { order: number[]; sampleSize: number; final: boolean };

const isClosed = (day: number) => day < todayNumber();

const parseVotes = (raw: Record<string, string>): number[][] => {
  const votes: number[][] = [];
  for (const v of Object.values(raw)) {
    try {
      const parsed: unknown = JSON.parse(v);
      if (isRanking(parsed)) votes.push(parsed);
    } catch {
      // ignore a corrupt entry
    }
  }
  return votes;
};

/** The crowd's combined gut ranking. Live while the day is open, frozen after. */
const readCrowd = async (day: number): Promise<Crowd> => {
  const compute = async (final: boolean): Promise<Crowd> => {
    const votes = parseVotes(await redis.hGetAll(gutKey(day)));
    return { order: bordaOrder(votes), sampleSize: votes.length, final };
  };
  if (!isClosed(day)) return compute(false);
  const frozen = await redis.hGet(gutFinalKey(day), 'v');
  if (frozen) return JSON.parse(frozen) as Crowd;
  const snap = await compute(true);
  // hSetNX is atomic: the first snapshot written is the one everyone sees.
  await redis.hSetNX(gutFinalKey(day), 'v', JSON.stringify(snap));
  const stored = await redis.hGet(gutFinalKey(day), 'v');
  return stored ? (JSON.parse(stored) as Crowd) : snap;
};

const beatStats = async (
  userId: string
): Promise<{ total: number; streak: number }> => {
  const raw = await redis.hGetAll(beatKey(userId));
  const wins = new Set(
    Object.entries(raw)
      .filter(([, v]) => v === '1')
      .map(([d]) => parseInt(d, 10))
  );
  let streak = 0;
  // Count back from the latest win (today's may not be decided yet).
  let d = Math.max(0, ...wins);
  while (d > 0 && wins.has(d)) {
    streak++;
    d--;
  }
  return { total: wins.size, streak };
};

const buildCrowdCheck = async (
  day: number,
  userId: string,
  puzzle: Puzzle,
  progress: Progress
): Promise<CrowdCheck> => {
  const crowd = await readCrowd(day);
  const yourGut = progress.guesses[0]?.correct.filter(Boolean).length ?? 0;
  const ready = crowd.sampleSize >= CROWD_MIN_VOTES;
  let crowdGut: number | null = null;
  let verdict: CrowdCheck['verdict'] = null;
  let crowdRank: CrowdCheck['crowdRank'] = null;
  let blunder: CrowdCheck['blunder'] = null;
  if (ready) {
    crowdGut = correctCount(crowd.order);
    verdict = yourGut > crowdGut ? 'beat' : yourGut === crowdGut ? 'tied' : 'lost';
    crowdRank = {};
    crowd.order.forEach((item, slot) => {
      const it = puzzle.items[item];
      if (it && crowdRank) crowdRank[it.label] = slot + 1;
    });
    const miss = biggestMiss(crowd.order);
    const missItem = miss ? puzzle.items[miss.item] : undefined;
    if (miss && missItem) {
      blunder = { label: missItem.label, crowd: miss.crowd, truth: miss.truth };
    }
    // Lock in the first verdict for this day (feeds the "beat the crowd" streak).
    await redis.hSetNX(beatKey(userId), String(day), verdict === 'beat' ? '1' : '0');
  }
  return {
    sampleSize: crowd.sampleSize,
    minVotes: CROWD_MIN_VOTES,
    ready,
    final: crowd.final,
    yourGut,
    crowdGut,
    verdict,
    crowdRank,
    blunder,
    beats: await beatStats(userId),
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
    state.crowdCheck = await buildCrowdCheck(day, userId, puzzle, progress);
    state.share = buildShare(state);
    state.shared = !!(await redis.hGet(sharedKey(day), userId));
  }
  return state;
};

export const submitGuess = async (
  day: number,
  userId: string,
  proposed: unknown
): Promise<StateResponse> => {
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
    // Your very first guess is your "gut" vote; the crowd is built from these.
    const canonical = ids.map((id) => order[Number(id)] as number);
    await redis.hSetNX(gutKey(day), userId, JSON.stringify(canonical));
  }

  if (progress.done) {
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

/** Posts the player's result as a comment on the current post, once per day. */
export const postResultComment = async (
  day: number,
  userId: string,
  postId: string
): Promise<void> => {
  const state = await buildState(day, userId);
  if (!state.done || !state.share) throw new Error('Finish the puzzle first.');
  const claimed = await redis.hSetNX(sharedKey(day), userId, '1');
  if (!claimed) throw new Error('You already posted your result.');
  try {
    await reddit.submitComment({
      id: postId as `t3_${string}`,
      text: state.share,
      runAs: 'USER',
    });
  } catch (e) {
    await redis.hDel(sharedKey(day), [userId]);
    throw e;
  }
};

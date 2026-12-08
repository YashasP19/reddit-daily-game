import { redis } from '@devvit/web/server';
import {
  CROWD_MIN_VOTES,
  type CrowdResponse,
  type CrowdResult,
} from '../../shared/api';
import { CROWD_PUZZLES, type CrowdPuzzle } from './crowdPuzzles';
import {
  N,
  biggestDisagreement,
  bordaOrder,
  contrarian,
  isRanking,
  similarity,
} from './crowdScoring';
import { seededOrder, todayNumber } from './game';

const puzzleFor = (day: number): CrowdPuzzle => {
  const p = CROWD_PUZZLES[(day - 1) % CROWD_PUZZLES.length];
  if (!p) throw new Error('no crowd puzzles');
  return p;
};

/** order[displayPos] = canonical item index. Hides the provisional order. */
const displayOrder = (day: number): number[] =>
  seededOrder(N, day * 104729 + 7);

const votesKey = (day: number) => `crowd:${day}:votes`;
const finalKey = (day: number) => `crowd:${day}:final`;

/** A round is open for the whole UTC day it belongs to. */
const isOpen = (day: number) => day >= todayNumber();

type Community = {
  order: number[];
  sampleSize: number;
  provisional: boolean;
  final: boolean;
};

const parseVotes = (raw: Record<string, string>): number[][] => {
  const votes: number[][] = [];
  for (const v of Object.values(raw)) {
    try {
      const parsed: unknown = JSON.parse(v);
      if (isRanking(parsed)) votes.push(parsed);
    } catch {
      // ignore corrupt entry
    }
  }
  return votes;
};

const computeCommunity = (votes: number[][]): Omit<Community, 'final'> => {
  const provisional = votes.length < CROWD_MIN_VOTES;
  return {
    sampleSize: votes.length,
    provisional,
    // Below the threshold there is no real consensus: show the editorial seed.
    order: provisional ? bordaOrder([]) : bordaOrder(votes),
  };
};

/** Live while open; frozen into a snapshot the first time it is read after close. */
const getCommunity = async (day: number): Promise<Community> => {
  if (isOpen(day)) {
    const raw = await redis.hGetAll(votesKey(day));
    return { ...computeCommunity(parseVotes(raw)), final: false };
  }
  const frozen = await redis.hGet(finalKey(day), 'v');
  if (frozen) return JSON.parse(frozen) as Community;
  const raw = await redis.hGetAll(votesKey(day));
  const snap: Community = { ...computeCommunity(parseVotes(raw)), final: true };
  // hSetNX is atomic, so the first snapshot written is the one everyone sees.
  await redis.hSetNX(finalKey(day), 'v', JSON.stringify(snap));
  const stored = await redis.hGet(finalKey(day), 'v');
  return stored ? (JSON.parse(stored) as Community) : snap;
};

const buildResult = (
  puzzle: CrowdPuzzle,
  community: Community,
  mine: number[]
): CrowdResult => {
  const pos: number[] = [];
  mine.forEach((item, i) => {
    pos[item] = i + 1;
  });
  const label = (i: number) => puzzle.items[i] ?? '?';
  const dis = biggestDisagreement(mine, community.order);
  const con = contrarian(mine, community.order);
  return {
    score: similarity(mine, community.order),
    contrarian: { score: con.score, items: con.items.map(label) },
    sampleSize: community.sampleSize,
    provisional: community.provisional,
    final: community.final,
    community: community.order.map((item) => ({
      label: label(item),
      yours: pos[item] ?? 0,
    })),
    disagreement: dis
      ? { label: label(dis.item), yours: dis.yours, crowd: dis.crowd }
      : null,
    prompt: dis
      ? `You put ${label(dis.item)} at #${dis.yours}; the crowd says #${dis.crowd}. Defend your take in the comments.`
      : 'You read the room perfectly. Which one do you think will split the crowd tomorrow?',
  };
};

export const buildCrowdState = async (
  day: number,
  userId: string
): Promise<CrowdResponse> => {
  const puzzle = puzzleFor(day);
  const order = displayOrder(day);
  const raw = await redis.hGet(votesKey(day), userId);
  let mine: number[] | null = null;
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (isRanking(parsed)) mine = parsed;
    } catch {
      mine = null;
    }
  }
  const state: CrowdResponse = {
    day,
    prompt: puzzle.prompt,
    axis: puzzle.axis,
    items: order.map((canon, displayPos) => ({
      id: String(displayPos),
      label: puzzle.items[canon] ?? '?',
    })),
    open: isOpen(day),
    submitted: mine !== null,
  };
  // Community results stay hidden until you have submitted your own prediction.
  if (mine) state.result = buildResult(puzzle, await getCommunity(day), mine);
  return state;
};

export const submitCrowdVote = async (
  day: number,
  userId: string,
  proposed: unknown
): Promise<CrowdResponse> => {
  const order = displayOrder(day);
  const ids = proposed;
  const valid =
    Array.isArray(ids) &&
    ids.length === N &&
    new Set(ids).size === N &&
    ids.every((p) => typeof p === 'string' && order[Number(p)] !== undefined);
  if (!valid) throw new Error('Invalid ranking');
  if (!isOpen(day)) throw new Error('This round has closed');
  const canonical = (ids as string[]).map((id) => order[Number(id)] as number);
  // hSetNX is atomic: only the first submission per user per day is stored.
  await redis.hSetNX(votesKey(day), userId, JSON.stringify(canonical));
  return buildCrowdState(day, userId);
};

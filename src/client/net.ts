import type { ApiError, CrowdResponse, StateResponse } from '../shared/api';

const isApiError = (x: unknown): x is ApiError =>
  typeof x === 'object' && x !== null && 'status' in x;

const parse = async <T extends object>(res: Response): Promise<T> => {
  const data: T | ApiError = await res.json();
  if (isApiError(data)) throw new Error(data.message);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return data;
};

export const fetchState = async (): Promise<StateResponse> =>
  parse<StateResponse>(await fetch('/api/state'));

export const postGuess = async (order: string[]): Promise<StateResponse> =>
  parse<StateResponse>(
    await fetch('/api/guess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order }),
    })
  );

export const msUntilNextPuzzle = (): number => {
  const now = new Date();
  const next = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1
  );
  return next - now.getTime();
};

export const formatCountdown = (ms: number): string => {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  return `${h}h ${String(m).padStart(2, '0')}m`;
};

export const fetchCrowd = async (): Promise<CrowdResponse> =>
  parse<CrowdResponse>(await fetch('/api/crowd'));

export const postCrowdVote = async (order: string[]): Promise<CrowdResponse> =>
  parse<CrowdResponse>(
    await fetch('/api/crowd/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ order }),
    })
  );

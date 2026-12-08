import type { ApiError, StateResponse } from '../shared/api';

const parse = async (res: Response): Promise<StateResponse> => {
  const data: StateResponse | ApiError = await res.json();
  if (!res.ok || 'status' in data) {
    throw new Error('message' in data ? data.message : `HTTP ${res.status}`);
  }
  return data;
};

export const fetchState = async (): Promise<StateResponse> =>
  parse(await fetch('/api/state'));

export const postGuess = async (order: string[]): Promise<StateResponse> =>
  parse(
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

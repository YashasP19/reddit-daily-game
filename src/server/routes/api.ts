import { Hono } from 'hono';
import { context } from '@devvit/web/server';
import type {
  ApiError,
  CrowdResponse,
  GuessResponse,
  StateResponse,
} from '../../shared/api';
import { buildCrowdState, submitCrowdVote } from '../core/crowd';
import { buildState, postDay, submitGuess } from '../core/game';

export const api = new Hono();

api.get('/state', async (c) => {
  const { userId, postId } = context;
  if (!userId) {
    return c.json<ApiError>({ status: 'error', message: 'Log in to play.' }, 401);
  }
  try {
    const day = await postDay(postId);
    return c.json<StateResponse>(await buildState(day, userId));
  } catch (error) {
    console.error('state error', error);
    return c.json<ApiError>({ status: 'error', message: 'Could not load puzzle.' }, 500);
  }
});

api.post('/guess', async (c) => {
  const { userId, postId } = context;
  if (!userId) {
    return c.json<ApiError>({ status: 'error', message: 'Log in to play.' }, 401);
  }
  try {
    const body = await c.req.json<{ order?: unknown }>();
    const day = await postDay(postId);
    return c.json<GuessResponse>(await submitGuess(day, userId, body.order));
  } catch (error) {
    console.error('guess error', error);
    return c.json<ApiError>({ status: 'error', message: 'Could not submit guess.' }, 400);
  }
});

api.get('/crowd', async (c) => {
  const { userId, postId } = context;
  if (!userId) {
    return c.json<ApiError>({ status: 'error', message: 'Log in to play.' }, 401);
  }
  try {
    const day = await postDay(postId);
    return c.json<CrowdResponse>(await buildCrowdState(day, userId));
  } catch (error) {
    console.error('crowd state error', error);
    return c.json<ApiError>({ status: 'error', message: 'Could not load round.' }, 500);
  }
});

api.post('/crowd/vote', async (c) => {
  const { userId, postId } = context;
  if (!userId) {
    return c.json<ApiError>({ status: 'error', message: 'Log in to play.' }, 401);
  }
  try {
    const body = await c.req.json<{ order?: unknown }>();
    const day = await postDay(postId);
    return c.json<CrowdResponse>(await submitCrowdVote(day, userId, body.order));
  } catch (error) {
    console.error('crowd vote error', error);
    const message = error instanceof Error ? error.message : 'Could not submit.';
    return c.json<ApiError>({ status: 'error', message }, 400);
  }
});

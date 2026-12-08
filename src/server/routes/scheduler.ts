import { Hono } from 'hono';
import { createDailyPost } from '../core/game';

export const scheduler = new Hono();

// Runs at 00:00 UTC every day and posts the new puzzle.
scheduler.post('/daily-post', async (c) => {
  try {
    const post = await createDailyPost();
    return c.json({ status: 'ok', postId: post.id }, 200);
  } catch (error) {
    console.error(`Daily post failed: ${error}`);
    return c.json({ status: 'error' }, 500);
  }
});

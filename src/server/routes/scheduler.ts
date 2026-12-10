import { Hono } from 'hono';
import { createDailyPost } from '../core/post';

export const scheduler = new Hono();

// Cron task declared in devvit.json: posts the daily case at 00:00 UTC.
scheduler.post('/daily-post', async (c) => {
  try {
    const post = await createDailyPost();
    return c.json({ status: 'ok', created: post !== null, postId: post?.id ?? null });
  } catch (error) {
    console.error(`Error creating scheduled post: ${error}`);
    return c.json({ status: 'error' }, 500);
  }
});

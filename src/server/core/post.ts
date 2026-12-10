import { reddit, redis } from '@devvit/web/server';
import { dayKey } from './daily';

// Creates today's case post. Second call on the same UTC day is a no-op so a
// double menu click or the cron task never duplicates the daily post.
export const createDailyPost = async () => {
  const date = dayKey();
  const key = `posted:${date}`;
  try {
    if (await redis.get(key)) return null;
  } catch (err) {
    console.error('posted guard read failed:', err);
  }
  const post = await reddit.submitCustomPost({
    title: `🔍 Subreddit Sleuth — the daily case for ${date}`,
    sendreplies: false,
  });
  try {
    await redis.set(key, post.id);
    await redis.expire(key, 60 * 60 * 48);
  } catch (err) {
    console.error('posted guard write failed:', err);
  }
  return post;
};

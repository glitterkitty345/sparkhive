import { createClient } from 'redis';
import { logger } from '../config/winstonLogger.js';

const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on('error', (err) => {
  console.error('Redis error:', err);
  try { logger?.error?.(err); } catch (_) {}
});

await redisClient.connect();
console.log('✅ Redis connected');

export { redisClient };
export default redisClient;

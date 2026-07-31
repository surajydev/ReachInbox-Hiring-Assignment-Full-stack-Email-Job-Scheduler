import { redis } from '../config/redis';
import { env } from '../config/env';

/**
 * Redis-backed per-sender hourly rate limiting.
 * 
 * Key format: rate_limit:{senderId}:{hourWindow}
 * hourWindow = Math.floor(timestamp / 3600000) — groups by 1-hour slots
 * 
 * Uses atomic INCR to safely handle concurrent workers/instances.
 * TTL of 7200s ensures automatic cleanup.
 */
export class RateLimitService {
  private getHourWindow(timestamp: number = Date.now()): number {
    return Math.floor(timestamp / 3600000);
  }

  private getKey(senderId: string, hourWindow?: number): string {
    const hw = hourWindow ?? this.getHourWindow();
    return `rate_limit:${senderId}:${hw}`;
  }

  /**
   * Check if a send is allowed for the given sender.
   * If allowed, atomically increments the counter.
   * Returns { allowed, retryAfterMs } if rate limited.
   */
  async canSend(senderId: string): Promise<{
    allowed: boolean;
    retryAfterMs: number;
    currentCount: number;
  }> {
    const now = Date.now();
    const hourWindow = this.getHourWindow(now);
    const key = this.getKey(senderId, hourWindow);
    const limit = env.MAX_EMAILS_PER_HOUR_PER_SENDER;

    // Atomic increment
    const count = await redis.incr(key);

    // Set TTL on first increment (2 hours for safety)
    if (count === 1) {
      await redis.expire(key, 7200);
    }

    if (count > limit) {
      // Decrement back since we won't use this slot
      await redis.decr(key);

      // Calculate ms until next hour window
      const nextHourStart = (hourWindow + 1) * 3600000;
      const retryAfterMs = nextHourStart - now;

      return {
        allowed: false,
        retryAfterMs,
        currentCount: count - 1,
      };
    }

    return {
      allowed: true,
      retryAfterMs: 0,
      currentCount: count,
    };
  }

  /**
   * Get current send count for a sender in the current hour.
   */
  async getCurrentCount(senderId: string): Promise<number> {
    const key = this.getKey(senderId);
    const count = await redis.get(key);
    return count ? parseInt(count, 10) : 0;
  }
}

export const rateLimitService = new RateLimitService();

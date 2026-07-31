import { Queue } from 'bullmq';
import { createRedisConnection } from '../config/redis';

export const EMAIL_QUEUE_NAME = 'email-send';

export const emailQueue = new Queue(EMAIL_QUEUE_NAME, {
  connection: createRedisConnection(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: {
      count: 1000, // Keep last 1000 completed jobs
    },
    removeOnFail: {
      count: 5000, // Keep last 5000 failed jobs
    },
  },
});

/**
 * Add a delayed email job to the queue.
 * @param emailJobId - The EmailJob ID from PostgreSQL
 * @param delayMs - Delay in milliseconds from now
 */
export const addEmailJob = async (
  emailJobId: string,
  delayMs: number
): Promise<string> => {
  const job = await emailQueue.add(
    'send-email',
    { emailJobId },
    {
      delay: Math.max(0, delayMs),
      jobId: emailJobId, // Use DB ID as jobId for idempotency
    }
  );

  return job.id!;
};

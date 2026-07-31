import { prisma } from '../config/database';
import { addEmailJob } from '../queues/email.queue';

/**
 * Recovery service — runs on server startup.
 * 
 * Handles two cases:
 * 1. SENDING status (stuck due to crash) → re-queue
 * 2. SCHEDULED status without bullmqJobId (missed during scheduling) → add to queue
 */
export const recoverStuckJobs = async (): Promise<void> => {
  console.log('[Recovery] Checking for stuck/missed jobs...');

  // Case 1: Jobs stuck in SENDING (server crashed mid-send)
  const stuckJobs = await prisma.emailJob.findMany({
    where: { status: 'SENDING' },
  });

  for (const job of stuckJobs) {
    console.log(`[Recovery] Re-queuing stuck job ${job.id} (was SENDING)`);

    await prisma.emailJob.update({
      where: { id: job.id },
      data: { status: 'QUEUED' },
    });

    const delayMs = Math.max(0, job.scheduledAt.getTime() - Date.now());
    await addEmailJob(job.id, delayMs);
  }

  // Case 2: Jobs that were SCHEDULED but never made it to BullMQ
  const missedJobs = await prisma.emailJob.findMany({
    where: {
      status: 'SCHEDULED',
      bullmqJobId: null,
    },
  });

  for (const job of missedJobs) {
    console.log(`[Recovery] Queuing missed job ${job.id}`);

    const delayMs = Math.max(0, job.scheduledAt.getTime() - Date.now());
    const bullmqJobId = await addEmailJob(job.id, delayMs);

    await prisma.emailJob.update({
      where: { id: job.id },
      data: {
        status: 'QUEUED',
        bullmqJobId,
      },
    });
  }

  console.log(
    `[Recovery] Done. Re-queued ${stuckJobs.length} stuck + ${missedJobs.length} missed jobs.`
  );
};

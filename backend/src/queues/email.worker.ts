import { Worker, Job } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import { prisma } from '../config/database';
import { rateLimitService } from '../services/ratelimit.service';
import { sendEmail } from '../services/smtp.service';
import { env } from '../config/env';
import { EMAIL_QUEUE_NAME, addEmailJob } from './email.queue';

/**
 * BullMQ Worker for processing email send jobs.
 * 
 * - Configurable concurrency via WORKER_CONCURRENCY env
 * - BullMQ limiter enforces MIN_DELAY_BETWEEN_SENDS_MS between sends
 * - Redis-backed per-sender hourly rate limiting
 * - Idempotency: checks DB status before sending
 */
export const createEmailWorker = (): Worker => {
  const worker = new Worker(
    EMAIL_QUEUE_NAME,
    async (job: Job) => {
      const { emailJobId } = job.data;

      // Fetch job from DB
      const emailJob = await prisma.emailJob.findUnique({
        where: { id: emailJobId },
        include: { sender: true },
      });

      if (!emailJob) {
        console.error(`[Worker] EmailJob ${emailJobId} not found in DB. Skipping.`);
        return;
      }

      // Idempotency guard: only process QUEUED jobs
      if (emailJob.status !== 'QUEUED') {
        console.log(`[Worker] EmailJob ${emailJobId} status is ${emailJob.status}, not QUEUED. Skipping.`);
        return;
      }

      // Rate limit check
      const rateCheck = await rateLimitService.canSend(emailJob.senderId);
      if (!rateCheck.allowed) {
        console.log(
          `[Worker] Rate limit reached for sender ${emailJob.senderId}. ` +
          `Count: ${rateCheck.currentCount}/${env.MAX_EMAILS_PER_HOUR_PER_SENDER}. ` +
          `Rescheduling in ${Math.ceil(rateCheck.retryAfterMs / 1000)}s.`
        );

        // Reschedule to next hour window
        // Reset status to QUEUED and re-add to queue
        await addEmailJob(emailJobId, rateCheck.retryAfterMs + 1000);
        return;
      }

      // Mark as SENDING
      await prisma.emailJob.update({
        where: { id: emailJobId },
        data: { status: 'SENDING' },
      });

      try {
        // Send email via Ethereal SMTP
        const previewUrl = await sendEmail(
          emailJob.sender,
          emailJob.recipientEmail,
          emailJob.subject,
          emailJob.body
        );

        // Mark as SENT
        await prisma.emailJob.update({
          where: { id: emailJobId },
          data: {
            status: 'SENT',
            sentAt: new Date(),
            errorMessage: previewUrl ? `Preview: ${previewUrl}` : null,
          },
        });

        console.log(
          `[Worker] ✅ Email sent to ${emailJob.recipientEmail} | Preview: ${previewUrl || 'N/A'}`
        );
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';

        // Mark as FAILED
        await prisma.emailJob.update({
          where: { id: emailJobId },
          data: {
            status: 'FAILED',
            errorMessage,
          },
        });

        console.error(`[Worker] ❌ Failed to send to ${emailJob.recipientEmail}: ${errorMessage}`);
        throw error; // Let BullMQ handle retry
      }
    },
    {
      connection: createRedisConnection(),
      concurrency: env.WORKER_CONCURRENCY,
      limiter: {
        max: 1,
        duration: env.MIN_DELAY_BETWEEN_SENDS_MS,
      },
    }
  );

  worker.on('completed', (job) => {
    console.log(`[Worker] Job ${job.id} completed`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed: ${err.message}`);
  });

  worker.on('error', (err) => {
    console.error(`[Worker] Error: ${err.message}`);
  });

  console.log(
    `[Worker] Started with concurrency=${env.WORKER_CONCURRENCY}, ` +
    `delay=${env.MIN_DELAY_BETWEEN_SENDS_MS}ms, ` +
    `maxPerHourPerSender=${env.MAX_EMAILS_PER_HOUR_PER_SENDER}`
  );

  return worker;
};

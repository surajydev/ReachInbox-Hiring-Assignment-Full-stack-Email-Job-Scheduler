import { prisma } from '../config/database';
import { addEmailJob } from '../queues/email.queue';
import { ScheduleEmailRequest } from '../types';

/**
 * Schedule a batch of emails.
 * 
 * 1. Calculates scheduledAt for each recipient based on startTime + index * delay
 * 2. Inserts EmailJob rows into PostgreSQL
 * 3. Adds BullMQ delayed jobs
 * 4. Updates DB status to QUEUED with bullmqJobId
 */
export const scheduleEmails = async (
  userId: string,
  request: ScheduleEmailRequest
): Promise<{ totalScheduled: number; jobIds: string[] }> => {
  const {
    recipients,
    subject,
    body,
    senderId,
    startTime,
    delayBetweenSeconds,
  } = request;

  // Verify sender exists
  const sender = await prisma.sender.findUnique({ where: { id: senderId } });
  if (!sender) {
    throw new Error(`Sender with id ${senderId} not found`);
  }

  const startTimeMs = new Date(startTime).getTime();
  const now = Date.now();
  const jobIds: string[] = [];

  // Process each recipient
  for (let i = 0; i < recipients.length; i++) {
    const recipientEmail = recipients[i].trim();
    if (!recipientEmail) continue;

    const scheduledAt = new Date(startTimeMs + i * delayBetweenSeconds * 1000);
    const delayMs = scheduledAt.getTime() - now;

    // Insert into DB directly as QUEUED
    const emailJob = await prisma.emailJob.create({
      data: {
        userId,
        senderId,
        recipientEmail,
        subject,
        body,
        scheduledAt,
        status: 'QUEUED',
      },
    });

    // Add to BullMQ queue as delayed job
    const bullmqJobId = await addEmailJob(emailJob.id, delayMs);

    // Store bullmqJobId in DB
    await prisma.emailJob.update({
      where: { id: emailJob.id },
      data: { bullmqJobId },
    });

    jobIds.push(emailJob.id);
  }

  return { totalScheduled: jobIds.length, jobIds };
};

/**
 * Get scheduled emails for a user (SCHEDULED or QUEUED status).
 */
export const getScheduledEmails = async (
  userId: string,
  page: number = 1,
  limit: number = 50
) => {
  const skip = (page - 1) * limit;

  const [emails, total] = await Promise.all([
    prisma.emailJob.findMany({
      where: {
        userId,
        status: { in: ['SCHEDULED', 'QUEUED'] },
      },
      include: { sender: { select: { email: true, name: true } } },
      orderBy: { scheduledAt: 'asc' },
      skip,
      take: limit,
    }),
    prisma.emailJob.count({
      where: {
        userId,
        status: { in: ['SCHEDULED', 'QUEUED'] },
      },
    }),
  ]);

  return { emails, total, page, limit };
};

/**
 * Get sent/failed emails for a user.
 */
export const getSentEmails = async (
  userId: string,
  page: number = 1,
  limit: number = 50
) => {
  const skip = (page - 1) * limit;

  const [emails, total] = await Promise.all([
    prisma.emailJob.findMany({
      where: {
        userId,
        status: { in: ['SENT', 'FAILED', 'SENDING'] },
      },
      include: { sender: { select: { email: true, name: true } } },
      orderBy: { sentAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.emailJob.count({
      where: {
        userId,
        status: { in: ['SENT', 'FAILED', 'SENDING'] },
      },
    }),
  ]);

  return { emails, total, page, limit };
};

/**
 * Get all senders.
 */
export const getSenders = async () => {
  return prisma.sender.findMany({
    select: {
      id: true,
      name: true,
      email: true,
    },
  });
};

import { Request, Response } from 'express';
import * as emailService from '../services/email.service';
import { ScheduleEmailRequest } from '../types';

export const scheduleEmails = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = (req as any).user;
    const body: ScheduleEmailRequest = req.body;

    // Validation
    if (!body.recipients || !Array.isArray(body.recipients) || body.recipients.length === 0) {
      res.status(400).json({ error: 'recipients array is required' });
      return;
    }
    if (!body.subject?.trim()) {
      res.status(400).json({ error: 'subject is required' });
      return;
    }
    if (!body.body?.trim()) {
      res.status(400).json({ error: 'body is required' });
      return;
    }
    if (!body.senderId) {
      res.status(400).json({ error: 'senderId is required' });
      return;
    }
    if (!body.startTime) {
      res.status(400).json({ error: 'startTime is required' });
      return;
    }

    const result = await emailService.scheduleEmails(user.id, {
      ...body,
      delayBetweenSeconds: body.delayBetweenSeconds || 2,
      hourlyLimit: body.hourlyLimit || 200,
    });

    res.status(201).json({
      message: `Successfully scheduled ${result.totalScheduled} emails`,
      ...result,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to schedule emails';
    console.error('[EmailController] Schedule error:', message);
    res.status(500).json({ error: message });
  }
};

export const getScheduledEmails = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = (req as any).user;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;

    const result = await emailService.getScheduledEmails(user.id, page, limit);
    res.json(result);
  } catch (error) {
    console.error('[EmailController] GetScheduled error:', error);
    res.status(500).json({ error: 'Failed to fetch scheduled emails' });
  }
};

export const getSentEmails = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = (req as any).user;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;

    const result = await emailService.getSentEmails(user.id, page, limit);
    res.json(result);
  } catch (error) {
    console.error('[EmailController] GetSent error:', error);
    res.status(500).json({ error: 'Failed to fetch sent emails' });
  }
};

export const getSenders = async (_req: Request, res: Response): Promise<void> => {
  try {
    const senders = await emailService.getSenders();
    res.json(senders);
  } catch (error) {
    console.error('[EmailController] GetSenders error:', error);
    res.status(500).json({ error: 'Failed to fetch senders' });
  }
};

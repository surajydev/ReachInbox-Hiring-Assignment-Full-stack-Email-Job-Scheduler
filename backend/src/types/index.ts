import { EmailStatus } from '@prisma/client';

export interface ScheduleEmailRequest {
  recipients: string[];
  subject: string;
  body: string;
  senderId: string;
  startTime: string; // ISO date string
  delayBetweenSeconds: number;
  hourlyLimit: number;
}

export interface EmailJobResponse {
  id: string;
  recipientEmail: string;
  subject: string;
  body: string;
  scheduledAt: string;
  sentAt: string | null;
  status: EmailStatus;
  senderEmail: string;
  errorMessage: string | null;
  createdAt: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
}

export interface AuthenticatedRequest extends Express.Request {
  user?: {
    id: string;
    email: string;
    name: string;
    avatar: string | null;
  };
}

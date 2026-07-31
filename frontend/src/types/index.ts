export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface Sender {
  id: string;
  name: string;
  email: string;
}

export interface EmailJob {
  id: string;
  recipientEmail: string;
  subject: string;
  body: string;
  scheduledAt: string;
  sentAt: string | null;
  status: 'SCHEDULED' | 'QUEUED' | 'SENDING' | 'SENT' | 'FAILED';
  errorMessage: string | null;
  createdAt: string;
  sender: {
    email: string;
    name: string;
  };
}

export interface ScheduleEmailRequest {
  recipients: string[];
  subject: string;
  body: string;
  senderId: string;
  startTime: string;
  delayBetweenSeconds: number;
  hourlyLimit: number;
}

export interface PaginatedResponse<T> {
  emails: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ScheduleResponse {
  message: string;
  totalScheduled: number;
  jobIds: string[];
}

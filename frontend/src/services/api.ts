import axios from 'axios';
import type {
  User,
  Sender,
  EmailJob,
  ScheduleEmailRequest,
  PaginatedResponse,
  ScheduleResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const getCurrentUser = (): Promise<User> =>
  api.get('/auth/me').then((res) => res.data);

// Emails
export const scheduleEmails = (data: ScheduleEmailRequest): Promise<ScheduleResponse> =>
  api.post('/emails/schedule', data).then((res) => res.data);

export const getScheduledEmails = (
  page: number = 1,
  limit: number = 50
): Promise<PaginatedResponse<EmailJob>> =>
  api.get('/emails/scheduled', { params: { page, limit } }).then((res) => res.data);

export const getSentEmails = (
  page: number = 1,
  limit: number = 50
): Promise<PaginatedResponse<EmailJob>> =>
  api.get('/emails/sent', { params: { page, limit } }).then((res) => res.data);

// Senders
export const getSenders = (): Promise<Sender[]> =>
  api.get('/emails/senders').then((res) => res.data);

export const getGoogleAuthUrl = (): string =>
  `${API_BASE_URL}/api/auth/google`;

export default api;

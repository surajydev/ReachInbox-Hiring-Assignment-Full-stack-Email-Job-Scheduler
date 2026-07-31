# ReachInbox – Full-stack Email Job Scheduler

A production-grade email scheduler service + dashboard built with TypeScript, Express.js, BullMQ, Redis, PostgreSQL, React, and TailwindCSS.

## 🏗️ Architecture Overview

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Frontend   │────▶│   Express    │────▶│  PostgreSQL  │
│  React/Vite  │     │   Backend    │     │   Database   │
│  TailwindCSS │◀────│   REST API   │     └──────────────┘
└──────────────┘     └──────┬───────┘
                            │
                     ┌──────▼───────┐     ┌──────────────┐
                     │   BullMQ     │────▶│    Redis      │
                     │   Queue +    │◀────│   (Persist)   │
                     │   Worker     │     └──────────────┘
                     └──────┬───────┘
                            │
                     ┌──────▼───────┐
                     │  Ethereal    │
                     │  SMTP Email  │
                     └──────────────┘
```

### How Scheduling Works

1. **API Request**: Frontend sends a batch schedule request with recipients, subject, body, sender, start time, delay, and hourly limit.
2. **Database Insert**: Each recipient gets an `EmailJob` row in PostgreSQL with status `SCHEDULED`.
3. **BullMQ Delayed Job**: For each job, a BullMQ delayed job is created with `delay = scheduledAt - now`. Status updates to `QUEUED`.
4. **Worker Processing**: When the delay expires, the BullMQ worker picks up the job:
   - Checks idempotency (only processes `QUEUED` jobs)
   - Checks per-sender hourly rate limit via Redis
   - Sends email via Ethereal SMTP
   - Updates status to `SENT` or `FAILED`

### Persistence on Restart

- **BullMQ + Redis**: All queued/delayed jobs persist in Redis. On server restart, the worker reconnects and processes jobs at their correct scheduled times.
- **PostgreSQL**: Source of truth for job status. The recovery service on startup:
  - Re-queues jobs stuck in `SENDING` status (crash recovery)
  - Queues jobs stuck in `SCHEDULED` without a `bullmqJobId`
- **No duplication**: Worker checks DB status before sending. If status isn't `QUEUED`, it skips.

### Rate Limiting & Concurrency

#### Worker Concurrency
- Configurable via `WORKER_CONCURRENCY` env var (default: 5)
- Multiple jobs process in parallel safely

#### Delay Between Sends
- BullMQ limiter: `max: 1, duration: MIN_DELAY_BETWEEN_SENDS_MS` (default: 2000ms = 2 seconds)
- Mimics real provider throttling

#### Per-Sender Hourly Rate Limiting
- **Redis-backed atomic counters**: Key = `rate_limit:{senderId}:{hourWindow}`
- `hourWindow = Math.floor(Date.now() / 3600000)` groups by 1-hour slots
- Atomic `INCR` ensures safety across multiple workers/instances
- When limit exceeded: job is **rescheduled to next hour window** (not dropped)
- TTL of 7200s on keys for automatic cleanup
- Configurable via `MAX_EMAILS_PER_HOUR_PER_SENDER` env var (default: 200)

#### Behavior Under Load (1000+ emails)
1. All jobs are inserted in DB and added to BullMQ as delayed jobs
2. Worker processes with configured concurrency (5 concurrent)
3. BullMQ limiter enforces 2s gap between individual sends
4. Per-sender hourly counter tracks sends; when limit (200) is hit, remaining jobs are rescheduled to the next hour window
5. Jobs are never dropped or permanently failed due to rate limiting

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+
- **Docker** (for Redis + PostgreSQL)
- **Google Cloud Console** project with OAuth 2.0 credentials

### 1. Start Infrastructure

```bash
docker-compose up -d
```

This starts:
- Redis on `localhost:6379`
- PostgreSQL on `localhost:5432` (user: `reachinbox`, password: `reachinbox`, db: `reachinbox`)

### 2. Backend Setup

```bash
cd backend

# Copy environment variables
cp .env.example .env

# Edit .env with your Google OAuth credentials
# GOOGLE_CLIENT_ID=your-client-id
# GOOGLE_CLIENT_SECRET=your-client-secret

# Install dependencies
npm install

# Run database migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Seed database with Ethereal email senders
npm run seed

# Start the backend
npm run dev
```

Backend runs on `http://localhost:3001`.

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`.

### 4. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project (or use existing)
3. Navigate to **APIs & Services** → **Credentials**
4. Create **OAuth 2.0 Client ID** (Web Application type)
5. Add Authorized redirect URI: `http://localhost:3001/api/auth/google/callback`
6. Add Authorized JavaScript origin: `http://localhost:5173`
7. Copy Client ID and Client Secret to `backend/.env`

### 5. Ethereal Email

Senders are automatically created via the seed script using [Ethereal Email](https://ethereal.email) test accounts. No manual setup needed.

To view sent emails, check the Ethereal preview URL logged by the worker in the console.

---

## 📦 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://reachinbox:reachinbox@localhost:5432/reachinbox` |
| `REDIS_URL` | Redis connection string | `redis://localhost:6379` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | - |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | - |
| `GOOGLE_CALLBACK_URL` | OAuth callback URL | `http://localhost:3001/api/auth/google/callback` |
| `JWT_SECRET` | JWT signing secret | `default-jwt-secret` |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `PORT` | Backend server port | `3001` |
| `WORKER_CONCURRENCY` | BullMQ worker concurrency | `5` |
| `MIN_DELAY_BETWEEN_SENDS_MS` | Min delay between sends | `2000` |
| `MAX_EMAILS_PER_HOUR_PER_SENDER` | Rate limit per sender/hour | `200` |

---

## ✅ Features Implemented

### Backend
- [x] Email scheduling API with batch support
- [x] BullMQ delayed jobs (no cron)
- [x] PostgreSQL persistence with Prisma ORM
- [x] Ethereal SMTP email sending
- [x] Server restart persistence (BullMQ + recovery service)
- [x] Idempotency guard (DB status check before send)
- [x] Configurable worker concurrency
- [x] Min delay between sends (BullMQ limiter)
- [x] Per-sender hourly rate limiting (Redis atomic counters)
- [x] Rate-limited jobs rescheduled (not dropped)
- [x] Google OAuth 2.0 authentication
- [x] JWT-based session management
- [x] Multiple sender support
- [x] Graceful shutdown handling

### Frontend
- [x] Google OAuth login (real, not mock)
- [x] Dashboard with user info + logout
- [x] Scheduled Emails tab with table
- [x] Sent Emails tab with table
- [x] Compose New Email modal
- [x] CSV/TXT file upload with email parsing
- [x] Sender selection dropdown
- [x] Schedule configuration (start time, delay, hourly limit)
- [x] Loading states (skeleton)
- [x] Empty states
- [x] Error handling with toast notifications
- [x] Auto-refresh every 10 seconds
- [x] Responsive design
- [x] Clean folder structure with reusable components
- [x] TypeScript types throughout

---

## 📁 Project Structure

```
├── backend/
│   ├── prisma/schema.prisma        # Database schema
│   ├── src/
│   │   ├── config/                 # env, database, redis, passport
│   │   ├── controllers/            # auth, email controllers
│   │   ├── middleware/              # auth middleware
│   │   ├── queues/                  # BullMQ queue + worker
│   │   ├── routes/                  # Express routes
│   │   ├── scripts/                 # Seed script
│   │   ├── services/                # email, ratelimit, recovery, smtp
│   │   ├── types/                   # TypeScript interfaces
│   │   ├── utils/                   # JWT utilities
│   │   └── index.ts                 # Entry point
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/              # Header, EmailTable, ComposeModal
│   │   │   └── ui/                  # Button, Input, Modal, Badge, etc.
│   │   ├── context/                 # AuthContext
│   │   ├── pages/                   # Login, Dashboard, AuthCallback
│   │   ├── services/                # API client
│   │   └── types/                   # TypeScript interfaces
├── docker-compose.yml
└── README.md
```

---

## 🔧 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/auth/google` | No | Initiate Google OAuth |
| GET | `/api/auth/google/callback` | No | OAuth callback |
| GET | `/api/auth/me` | Yes | Get current user |
| POST | `/api/emails/schedule` | Yes | Schedule email batch |
| GET | `/api/emails/scheduled` | Yes | List scheduled emails |
| GET | `/api/emails/sent` | Yes | List sent emails |
| GET | `/api/emails/senders` | Yes | List available senders |
| GET | `/api/health` | No | Health check |

---

## 📝 Assumptions & Trade-offs

1. **Ethereal Email**: Uses auto-generated test accounts. In production, you'd configure real SMTP providers.
2. **Rate Limiting**: Per-sender hourly limits only. Global limits could be added as an enhancement.
3. **JWT Auth**: Stateless JWT tokens (7-day expiry). No server-side session store needed.
4. **File Upload**: CSV/TXT parsing uses regex email extraction. Handles common formats.
5. **No Figma**: Built with a clean dark theme since no Figma link was provided.
6. **Single Instance**: While rate limiting is multi-worker safe, tested primarily with single Node.js process.

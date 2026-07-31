import express from 'express';
import cors from 'cors';
import passport from './config/passport';
import { env } from './config/env';
import { prisma } from './config/database';
import authRoutes from './routes/auth.routes';
import emailRoutes from './routes/email.routes';
import { createEmailWorker } from './queues/email.worker';
import { recoverStuckJobs } from './services/recovery.service';

const app = express();

// Middleware
app.use(cors({
  origin: env.FRONTEND_URL,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/emails', emailRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
const start = async () => {
  try {
    // Verify DB connection
    await prisma.$connect();
    console.log('✅ Database connected');

    // Start BullMQ worker
    createEmailWorker();
    console.log('✅ Email worker started');

    // Recover stuck/missed jobs from previous run
    await recoverStuckJobs();

    // Start Express
    app.listen(env.PORT, () => {
      console.log(`\n🚀 ReachInbox Backend running on http://localhost:${env.PORT}`);
      console.log(`   Frontend URL: ${env.FRONTEND_URL}`);
      console.log(`   Google OAuth: ${env.GOOGLE_CALLBACK_URL}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

start();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down...');
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down...');
  await prisma.$disconnect();
  process.exit(0);
});

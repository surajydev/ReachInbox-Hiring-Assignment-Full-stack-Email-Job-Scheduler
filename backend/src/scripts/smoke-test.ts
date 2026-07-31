import { prisma } from '../config/database';
import { scheduleEmails } from '../services/email.service';

async function runSmokeTest() {
  console.log('🧪 Starting Smoke Test for Email Scheduler...\n');

  // Find or create a test user
  let user = await prisma.user.findFirst();
  if (!user) {
    user = await prisma.user.create({
      data: {
        googleId: 'test-google-id-smoke-test',
        name: 'Smoke Test User',
        email: 'smoketest@reachinbox.ai',
      },
    });
  }

  // Get a sender
  const sender = await prisma.sender.findFirst();
  if (!sender) {
    console.error('❌ No sender found in DB! Make sure database is seeded.');
    process.exit(1);
  }

  const testRecipients = [
    'surajyadav052005@gmail.com',
    'ramrekhayadav98075@gmail.com',
  ];

  const now = new Date();
  // Schedule to start 2 seconds from now
  const startTime = new Date(now.getTime() + 2000).toISOString();

  console.log(`  👤 Sender: ${sender.name} (${sender.email})`);
  console.log(`  📬 Recipients: ${testRecipients.join(', ')}`);
  console.log(`  ⏰ Start Time: ${startTime}`);
  console.log(`  ⏱️ Delay Between Emails: 2 seconds\n`);

  const result = await scheduleEmails(user.id, {
    recipients: testRecipients,
    subject: '🔥 Smoke Test - ReachInbox Email Job Scheduler',
    body: '<h1>Smoke Test Successful!</h1><p>This email was scheduled via BullMQ and sent using Ethereal SMTP.</p>',
    senderId: sender.id,
    startTime,
    delayBetweenSeconds: 2,
    hourlyLimit: 200,
  });

  console.log(`✅ Scheduled ${result.totalScheduled} emails successfully!`);
  console.log(`   Job IDs: ${result.jobIds.join(', ')}\n`);
  console.log('⏳ Waiting for BullMQ worker to process and dispatch jobs...\n');
}

runSmokeTest()
  .catch((err) => {
    console.error('❌ Smoke test failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

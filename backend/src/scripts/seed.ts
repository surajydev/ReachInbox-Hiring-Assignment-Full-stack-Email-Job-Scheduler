import nodemailer from 'nodemailer';
import { prisma } from '../config/database';

/**
 * Seed script: Creates Ethereal test accounts and inserts them as Senders.
 * Run with: npm run seed
 */
async function seed() {
  console.log('🌱 Seeding database with Ethereal senders...\n');

  const senderNames = [
    { name: 'ReachInbox Sales', prefix: 'sales' },
    { name: 'ReachInbox Marketing', prefix: 'marketing' },
    { name: 'ReachInbox Support', prefix: 'support' },
  ];

  for (const { name } of senderNames) {
    // Check if sender already exists by name
    const existing = await prisma.sender.findFirst({
      where: { name },
    });

    if (existing) {
      console.log(`  ⏭️  Sender "${name}" already exists (${existing.email})`);
      continue;
    }

    try {
      // Create Ethereal test account
      const testAccount = await nodemailer.createTestAccount();

      // Use upsert to handle duplicate emails from Ethereal
      const sender = await prisma.sender.upsert({
        where: { email: testAccount.user },
        update: { name },
        create: {
          name,
          email: testAccount.user,
          smtpHost: testAccount.smtp.host,
          smtpPort: testAccount.smtp.port,
          smtpUser: testAccount.user,
          smtpPass: testAccount.pass,
        },
      });

      console.log(`  ✅ Created sender "${name}"`);
      console.log(`     Email: ${sender.email}`);
      console.log(`     SMTP: ${sender.smtpHost}:${sender.smtpPort}`);
      console.log('');
    } catch (error) {
      console.log(`  ⚠️  Skipped "${name}" (Ethereal returned duplicate email)`);
    }
  }

  console.log('🌱 Seeding complete!');
}

seed()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

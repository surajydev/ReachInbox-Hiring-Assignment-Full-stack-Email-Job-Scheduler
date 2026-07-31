import { prisma } from '../config/database';

async function checkResults() {
  const jobs = await prisma.emailJob.findMany({
    where: {
      recipientEmail: {
        in: ['surajyadav052005@gmail.com', 'ramrekhayadav98075@gmail.com'],
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 2,
  });

  console.log(JSON.stringify(jobs, null, 2));
  await prisma.$disconnect();
}

checkResults();

import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
p.sender.findMany().then(senders => {
  senders.forEach(s => {
    console.log(`${s.name} | ${s.smtpUser} | ${s.smtpPass}`);
  });
  return p['$disconnect']();
});

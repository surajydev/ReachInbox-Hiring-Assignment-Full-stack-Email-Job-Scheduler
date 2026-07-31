import nodemailer from 'nodemailer';
import { Sender } from '@prisma/client';

// Cache transporters by senderId to avoid recreating
const transporterCache = new Map<string, nodemailer.Transporter>();

/**
 * Get or create a Nodemailer transporter for a sender.
 */
export const getTransporter = (sender: Sender): nodemailer.Transporter => {
  if (transporterCache.has(sender.id)) {
    return transporterCache.get(sender.id)!;
  }

  const transporter = nodemailer.createTransport({
    host: sender.smtpHost,
    port: sender.smtpPort,
    secure: false,
    auth: {
      user: sender.smtpUser,
      pass: sender.smtpPass,
    },
  });

  transporterCache.set(sender.id, transporter);
  return transporter;
};

/**
 * Send an email via Ethereal SMTP.
 * Returns the Ethereal preview URL.
 */
export const sendEmail = async (
  sender: Sender,
  recipientEmail: string,
  subject: string,
  body: string
): Promise<string | null> => {
  const transporter = getTransporter(sender);

  const info = await transporter.sendMail({
    from: `"${sender.name}" <${sender.email}>`,
    to: recipientEmail,
    subject,
    html: body,
    text: body.replace(/<[^>]*>/g, ''), // Strip HTML for text version
  });

  // Get Ethereal preview URL
  const previewUrl = nodemailer.getTestMessageUrl(info);
  return previewUrl ? String(previewUrl) : null;
};

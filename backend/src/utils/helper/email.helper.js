import nodemailer from 'nodemailer';
import { mailConfig } from '../../config/index.js';
import logger from '../../config/logger.config.js';

let transporter = null;

function getTransporter() {
  if (transporter) {
    return transporter;
  }

  if (!mailConfig.host || !mailConfig.user || !mailConfig.pass) {
    return null;
  }

  transporter = nodemailer.createTransport({
    host: mailConfig.host,
    port: mailConfig.port,
    secure: mailConfig.port === 465,
    auth: {
      user: mailConfig.user,
      pass: mailConfig.pass,
    },
  });

  return transporter;
}

export async function sendRegistrationConfirmationEmail({
  to,
  participantName,
  eventTitle,
  eventDate,
  startTime,
  venue,
  ticketName,
  registrationCode,
}) {
  const mailer = getTransporter();
  if (!mailer) {
    logger.info('SMTP not configured; skipping confirmation email', {
      to,
      registrationCode,
    });
    return { sent: false, skipped: true };
  }

  try {
    await mailer.sendMail({
      from: mailConfig.from,
      to,
      subject: `Registration Confirmed: ${eventTitle} (${registrationCode})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>You're registered for ${eventTitle}!</h2>
          <p>Hi ${participantName},</p>
          <p>Your free registration has been confirmed. Here are your ticket details:</p>
          <ul>
            <li><strong>Registration ID:</strong> ${registrationCode}</li>
            <li><strong>Ticket Category:</strong> ${ticketName}</li>
            <li><strong>Date:</strong> ${eventDate} at ${startTime}</li>
            <li><strong>Venue:</strong> ${venue}</li>
          </ul>
          <p>Please keep your Registration ID handy at the event check-in.</p>
        </div>
      `,
    });

    logger.info('Confirmation email sent', { to, registrationCode });
    return { sent: true, skipped: false };
  } catch (error) {
    logger.error('Failed to send confirmation email', {
      to,
      registrationCode,
      message: error.message,
    });
    return { sent: false, skipped: false };
  }
}

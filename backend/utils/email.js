/**
 * Email Utility using Nodemailer
 */

const nodemailer = require('nodemailer');

const createTransport = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const emailTemplates = {
  'verify-email': ({ name, url }) => ({
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0f172a; padding: 30px; text-align: center;">
          <h1 style="color: #38bdf8; margin: 0;">AttendX</h1>
        </div>
        <div style="padding: 30px; background: #f8fafc;">
          <h2>Welcome, ${name}!</h2>
          <p>Please verify your email address to get started.</p>
          <a href="${url}" style="display:inline-block;padding:12px 24px;background:#0ea5e9;color:#fff;text-decoration:none;border-radius:6px;">Verify Email</a>
          <p style="color:#6b7280;font-size:12px;margin-top:20px;">If you didn't create this account, ignore this email.</p>
        </div>
      </div>
    `,
  }),

  'reset-password': ({ name, url }) => ({
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: #0f172a; padding: 30px; text-align: center;">
          <h1 style="color: #38bdf8; margin: 0;">AttendX</h1>
        </div>
        <div style="padding: 30px; background: #f8fafc;">
          <h2>Password Reset Request</h2>
          <p>Hi ${name}, you requested to reset your password.</p>
          <a href="${url}" style="display:inline-block;padding:12px 24px;background:#ef4444;color:#fff;text-decoration:none;border-radius:6px;">Reset Password</a>
          <p style="color:#6b7280;font-size:12px;margin-top:20px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
        </div>
      </div>
    `,
  }),
};

/**
 * Send email
 */
const sendEmail = async ({ to, subject, template, data, html }) => {
  if (!process.env.EMAIL_USER) {
    console.log(`[EMAIL SKIPPED] To: ${to} Subject: ${subject}`);
    return;
  }

  const transporter = createTransport();
  const emailContent = template ? emailTemplates[template]?.(data) : { html };

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || `AttendX <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html: emailContent?.html,
  });

  console.log(`✉️  Email sent to ${to}: ${subject}`);
};

module.exports = { sendEmail };

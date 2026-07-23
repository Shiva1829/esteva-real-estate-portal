const nodemailer = require('nodemailer');

/**
 * Sends an email. If SMTP credentials are not configured (local/dev),
 * the email is simply logged to the console so the flow can still be
 * tested end-to-end. Plug real SMTP / SendGrid / SES credentials into
 * .env to enable real delivery in production.
 */
const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log('--------------------------------------------------');
    console.log('[DEV MODE] Email not sent (no SMTP configured).');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Body:', html);
    console.log('--------------------------------------------------');
    return { simulated: true };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  return transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject,
    html,
  });
};

module.exports = sendEmail;

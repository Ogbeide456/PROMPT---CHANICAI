let transporter;

async function createTransporter() {
  const host = process.env.SMTP_HOST?.trim(); {/* e.g., smtp.example.com */ }
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD?.trim();
  const secureValue = process.env.SMTP_SECURE?.trim().toLowerCase();

  if (!host || !user || !password || !process.env.SMTP_PORT?.trim()) {
    throw new Error("SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD must be configured.");
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("SMTP_PORT must be a valid TCP port.");
  }

  if (secureValue && secureValue !== "true" && secureValue !== "false") {
    throw new Error("SMTP_SECURE must be either true or false.");
  }

  const nodemailer = await import("nodemailer");
  return nodemailer.default.createTransport({
    host,
    port,
    secure: secureValue ? secureValue === "true" : port === 465,
    auth: { user, pass: password },
  });
}

async function sendEmail({ to, subject, html, text, headers }) {
  const from = process.env.WAITLIST_FROM_EMAIL?.trim(); {/* e.g., no-reply@promptchanic.com */ }
  if (!from) {
    throw new Error("WAITLIST_FROM_EMAIL must be configured for SMTP email delivery.");
  }

  if (!to || !subject || !html || !text) {
    throw new Error("Email recipient, subject, HTML, and text content are required.");
  }

  if (!transporter) {
    transporter = await createTransporter();
  }

  const result = await transporter.sendMail({ from, to, subject, html, text, headers });
  if (result.rejected?.length) {
    throw new Error("The SMTP server rejected one or more email recipients.");
  }
}

exports.sendEmail = sendEmail;
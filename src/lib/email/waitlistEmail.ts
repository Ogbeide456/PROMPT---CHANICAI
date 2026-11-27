import { renderWaitlistEmailHtml } from "@/components/email/Email";
import { sendEmail } from "@/index";
import { getServerEnv, hasAnySmtpConfig, hasSmtpConfig } from "@/lib/env";
import type { EmailTransport, WaitlistEmailPayload } from "@/lib/waitlist/types";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildUnsubscribeHtml(unsubscribeUrl: string): string {
  const safeUnsub = escapeHtml(unsubscribeUrl);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Unsubscribe from PromptChanic waitlist</title>
  </head>
  <body style="margin:0;padding:24px;background-color:#05070D;color:#F2F5FA;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#0B2559;border:1px solid rgba(154,164,181,0.35);border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:32px;">
          <h1 style="margin:0 0 16px 0;font-size:22px;line-height:1.25;color:#F2F5FA;">
            Unsubscribe from PromptChanic Waitlist
          </h1>
          <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#9AA4B5;">
            Click the button below to remove this email address from future PromptChanic waitlist and launch updates.
          </p>
          <p style="margin:0 0 24px 0;">
            <a href="${safeUnsub}" style="display:inline-block;padding:13px 24px;background-color:#4DB8FF;color:#05070D;text-decoration:none;border-radius:8px;font-weight:700;font-size:15px;">
              Confirm Unsubscribe
            </a>
          </p>
          <p style="margin:0;font-size:12px;line-height:1.5;color:#9AA4B5;">
            If you did not request to unsubscribe, you can safely ignore this message.
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export class NodemailerEmailTransport implements EmailTransport {
  async sendWaitlistWelcome(payload: WaitlistEmailPayload & { confirmUrl: string }): Promise<void> {
    await sendEmail({
      to: payload.to,
      subject: "You just joined the PromptChanic waitlist — confirm your spot",
      html: renderWaitlistEmailHtml({
        confirmUrl: payload.confirmUrl,
        unsubscribeUrl: payload.unsubscribeUrl,
      }),
      text: [
        "You just joined the PromptChanic early-access waitlist.",
        "",
        "Thank you for registering your interest. Please confirm your email address to complete your registration:",
        payload.confirmUrl,
        "",
        "Once confirmed, you will receive an invitation and early-access instructions when the main PromptChanic app launches, before general availability.",
        "",
        "This confirmation link expires in 48 hours. If you did not request to join, you can ignore this email.",
        "",
        `Unsubscribe from waitlist emails: ${payload.unsubscribeUrl}`,
        "",
        "Sincerely,",
        "The PromptChanic Early Access Team",
      ].join("\n"),
      headers: {
        "List-Unsubscribe": `<${payload.unsubscribeUrl}>`,
      },
    });
  }

  async sendUnsubscribeLink(payload: WaitlistEmailPayload): Promise<void> {
    await sendEmail({
      to: payload.to,
      subject: "Confirm your PromptChanic waitlist unsubscribe",
      html: buildUnsubscribeHtml(payload.unsubscribeUrl),
      text: [
        "Confirm your PromptChanic waitlist unsubscribe request:",
        payload.unsubscribeUrl,
      ].join("\n"),
    });
  }
}

export class ConsoleDevEmailTransport implements EmailTransport {
  async sendWaitlistWelcome(payload: WaitlistEmailPayload & { confirmUrl: string }): Promise<void> {
    console.info(
      `[DEV EMAIL] Waitlist Welcome -> ${payload.to}\n  Confirm: ${payload.confirmUrl}\n  Unsubscribe: ${payload.unsubscribeUrl}`,
    );
  }

  async sendUnsubscribeLink(payload: WaitlistEmailPayload): Promise<void> {
    console.info(
      `[DEV EMAIL] Waitlist Unsubscribe -> ${payload.to}\n  Unsubscribe: ${payload.unsubscribeUrl}`,
    );
  }
}

export function getEmailTransport(): EmailTransport {
  const env = getServerEnv();
  if (hasSmtpConfig(env)) {
    return new NodemailerEmailTransport();
  }

  if (hasAnySmtpConfig(env) || env.isProduction) {
    throw new Error(
      "Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, and WAITLIST_FROM_EMAIL for email delivery.",
    );
  }

  return new ConsoleDevEmailTransport();
}

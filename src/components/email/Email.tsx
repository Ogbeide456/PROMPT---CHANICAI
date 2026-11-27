export interface EmailProps {
  confirmUrl: string;
  unsubscribeUrl: string;
}

function escapeHtmlAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function renderWaitlistEmailHtml({
  confirmUrl,
  unsubscribeUrl,
}: EmailProps): string {
  const safeConfirmUrl = escapeHtmlAttribute(confirmUrl);
  const safeUnsubscribeUrl = escapeHtmlAttribute(unsubscribeUrl);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Confirm your PromptChanic early-access waitlist spot</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#000000;color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tbody>
        <tr>
          <td align="center">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px;border:1px solid rgba(77,184,255,0.35);border-radius:16px;background-color:#03060E;border-collapse:separate;">
              <tbody>
                <tr>
                  <td style="padding:32px 28px;">
                    <p style="margin:0 0 12px;color:#4DB8FF;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;">PromptChanic Early Access</p>
                    <h1 style="margin:0 0 20px;color:#F8FAFC;font-size:26px;line-height:1.25;">Thank you for joining our waitlist</h1>
                    <p style="margin:0 0 16px;font-size:15px;line-height:1.7;">Dear early-access subscriber,</p>
                    <p style="margin:0 0 16px;color:#CBD5E1;font-size:15px;line-height:1.7;">Thank you for registering your interest in PromptChanic. We have received your request to join our early-access waitlist. Please confirm your email address below to complete your registration.</p>
                    <p style="margin:24px 0;text-align:center;">
                      <a href="${safeConfirmUrl}" style="display:inline-block;padding:14px 24px;border-radius:8px;background-color:#4DB8FF;color:#000000;font-size:15px;font-weight:700;text-decoration:none;">Confirm my email address</a>
                    </p>
                    <h2 style="margin:28px 0 10px;color:#F8FAFC;font-size:17px;">What happens next?</h2>
                    <p style="margin:0 0 16px;color:#CBD5E1;font-size:14px;line-height:1.7;">Once you confirm, your address will be added to the confirmed waitlist. When the main PromptChanic app launches, we will email you with an invitation and early-access instructions before general availability.</p>
                    <p style="margin:0 0 16px;color:#CBD5E1;font-size:14px;line-height:1.7;">PromptChanic is being built to help people write clearer AI prompts using proven frameworks, explore curated examples, practice their skills, and find verified shortcuts for AI tools—all in one place.</p>
                    <p style="margin:0 0 20px;color:#94A3B8;font-size:13px;line-height:1.7;">This confirmation link expires in 48 hours. If you did not request to join, you can ignore this message. You may unsubscribe from waitlist emails at any time.</p>
                    <p style="margin:0;padding-top:18px;border-top:1px solid rgba(148,163,184,0.2);color:#94A3B8;font-size:13px;line-height:1.7;">Sincerely,<br />The PromptChanic Early Access Team</p>
                    <p style="margin:18px 0 0;color:#94A3B8;font-size:12px;line-height:1.6;">To stop receiving waitlist and launch emails, <a href="${safeUnsubscribeUrl}" style="color:#4DB8FF;text-decoration:underline;">unsubscribe here</a>.</p>
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  </body>
</html>`;
}

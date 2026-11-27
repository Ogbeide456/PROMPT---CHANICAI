import { describe, expect, it } from "vitest";
import { renderWaitlistEmailHtml } from "@/components/email/Email";

describe("PromptChanic waitlist email", () => {
  it("includes confirmation, launch timing, and unsubscribe details", () => {
    const markup = renderWaitlistEmailHtml({
      confirmUrl: "https://promptchanic.example/waitlist/confirm?token=confirm&source=email",
      unsubscribeUrl: "https://promptchanic.example/waitlist/unsubscribe?token=unsubscribe",
    });

    expect(markup).toContain("Thank you for joining our waitlist");
    expect(markup).toContain("When the main PromptChanic app launches");
    expect(markup).toContain("Confirm my email address");
    expect(markup).toContain(
      'href="https://promptchanic.example/waitlist/confirm?token=confirm&amp;source=email"',
    );
    expect(markup).toContain("unsubscribe here");
  });
});

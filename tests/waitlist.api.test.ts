import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it } from "vitest";
import { POST as joinWaitlistRoute } from "@/app/api/waitlist/route";
import { InMemoryWaitlistRepository } from "@/lib/waitlist/repository";
import {
  confirmWaitlistToken,
  joinWaitlist,
  RateLimitError,
  requestUnsubscribe,
  unsubscribeByToken,
  ValidationError,
} from "@/lib/waitlist/service";
import type { EmailTransport } from "@/lib/waitlist/types";

function createFakeEmailTransport() {
  const sentWelcomes: Array<{ to: string; confirmUrl: string; unsubscribeUrl: string }> = [];
  const sentUnsubscribes: Array<{ to: string; unsubscribeUrl: string }> = [];

  const transport: EmailTransport = {
    async sendWaitlistWelcome(payload) {
      sentWelcomes.push(payload);
    },
    async sendUnsubscribeLink(payload) {
      sentUnsubscribes.push(payload);
    },
  };

  return { transport, sentWelcomes, sentUnsubscribes };
}

function extractToken(urlString: string): string {
  const parsed = new URL(urlString);
  return parsed.searchParams.get("token") ?? "";
}

describe("PromptChanic Phase 1 Waitlist Service & API", () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    for (const dir of tempDirs) {
      await fs.rm(dir, { recursive: true, force: true });
    }
    tempDirs.length = 0;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.SMTP_HOST;
    delete process.env.SMTP_PORT;
    delete process.env.SMTP_SECURE;
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASSWORD;
    delete process.env.WAITLIST_FROM_EMAIL;
  });

  it("accepts a valid Gmail signup with explicit consent, sends welcome+confirm email, and confirms spot", async () => {
    const repository = new InMemoryWaitlistRepository();
    const { transport, sentWelcomes } = createFakeEmailTransport();
    const deps = {
      repository,
      emailTransport: transport,
      siteUrl: "https://promptguru.example",
      tokenSecret: "test-secret-0123456789abcdef",
      isProduction: false,
    };

    const result = await joinWaitlist(
      {
        email: "  Alex.Builder@Gmail.com ",
        consent: true,
        honeypot: "",
        signupSource: "hero",
      },
      "203.0.113.10",
      deps,
    );

    expect(result.ok).toBe(true);
    expect(result.outcome).toBe("pending_sent");
    expect(repository.subscribers).toHaveLength(1);
    expect(repository.subscribers[0].email).toBe("alex.builder@gmail.com");
    expect(repository.subscribers[0].status).toBe("pending");
    expect(repository.subscribers[0].consentGiven).toBe(true);
    expect(sentWelcomes).toHaveLength(1);
    expect(sentWelcomes[0].to).toBe("alex.builder@gmail.com");

    const confirmToken = extractToken(sentWelcomes[0].confirmUrl);
    const confirmation = await confirmWaitlistToken(confirmToken, deps);
    expect(confirmation.ok).toBe(true);
    expect(confirmation.status).toBe("confirmed");
    expect(repository.subscribers[0].status).toBe("confirmed");
    expect(repository.subscribers[0].confirmedAt).not.toBeNull();
  });

  it("rejects invalid email addresses cleanly", async () => {
    const repository = new InMemoryWaitlistRepository();
    const { transport, sentWelcomes } = createFakeEmailTransport();

    for (const badEmail of ["", "not-an-email", "user@nodot", "@missing-local.com"]) {
      await expect(
        joinWaitlist(
          { email: badEmail, consent: true, honeypot: "" },
          "203.0.113.11",
          { repository, emailTransport: transport },
        ),
      ).rejects.toThrowError(ValidationError);
    }

    expect(repository.subscribers).toHaveLength(0);
    expect(sentWelcomes).toHaveLength(0);
  });

  it("rejects missing or false consent before writing or emailing", async () => {
    const repository = new InMemoryWaitlistRepository();
    const { transport, sentWelcomes } = createFakeEmailTransport();

    await expect(
      joinWaitlist(
        { email: "reader@gmail.com", consent: false, honeypot: "" },
        "203.0.113.12",
        { repository, emailTransport: transport },
      ),
    ).rejects.toThrowError(ValidationError);

    expect(repository.subscribers).toHaveLength(0);
    expect(sentWelcomes).toHaveLength(0);
  });

  it("handles duplicate confirmed emails cleanly without creating duplicate rows or emails", async () => {
    const repository = new InMemoryWaitlistRepository();
    const { transport, sentWelcomes } = createFakeEmailTransport();
    const deps = {
      repository,
      emailTransport: transport,
      siteUrl: "https://promptguru.example",
      tokenSecret: "test-secret-0123456789abcdef",
      isProduction: false,
    };

    await joinWaitlist({ email: "repeat@gmail.com", consent: true }, "203.0.113.13", deps);
    const confirmToken = extractToken(sentWelcomes[0].confirmUrl);
    await confirmWaitlistToken(confirmToken, deps);

    const duplicate = await joinWaitlist(
      { email: "REPEAT@gmail.com", consent: true },
      "203.0.113.14",
      deps,
    );

    expect(duplicate.ok).toBe(true);
    expect(duplicate.outcome).toBe("already_confirmed");
    expect(repository.subscribers).toHaveLength(1);
    expect(sentWelcomes).toHaveLength(1);
  });

  it("ignores bot submissions with a filled honeypot field", async () => {
    const repository = new InMemoryWaitlistRepository();
    const { transport, sentWelcomes } = createFakeEmailTransport();

    const result = await joinWaitlist(
      { email: "bot@gmail.com", consent: true, honeypot: "http://spam.example" },
      "203.0.113.15",
      { repository, emailTransport: transport },
    );

    expect(result.ok).toBe(true);
    expect(result.outcome).toBe("honeypot_ignored");
    expect(repository.subscribers).toHaveLength(0);
    expect(sentWelcomes).toHaveLength(0);
  });

  it("enforces rate limiting and supports full unsubscribe flow", async () => {
    const repository = new InMemoryWaitlistRepository();
    const { transport, sentWelcomes, sentUnsubscribes } = createFakeEmailTransport();
    const deps = {
      repository,
      emailTransport: transport,
      siteUrl: "https://promptguru.example",
      tokenSecret: "test-secret-0123456789abcdef",
      isProduction: false,
    };

    await joinWaitlist({ email: "optout@gmail.com", consent: true }, "203.0.113.16", deps);
    const confirmToken = extractToken(sentWelcomes[0].confirmUrl);
    await confirmWaitlistToken(confirmToken, deps);

    await requestUnsubscribe({ email: "optout@gmail.com", honeypot: "" }, "203.0.113.16", deps);
    expect(sentUnsubscribes).toHaveLength(1);

    const unsubToken = extractToken(sentUnsubscribes[0].unsubscribeUrl);
    const unsubResult = await unsubscribeByToken(unsubToken, deps);
    expect(unsubResult.ok).toBe(true);
    expect(unsubResult.status).toBe("unsubscribed");
    expect(repository.subscribers[0].status).toBe("unsubscribed");

    for (let i = 0; i < 8; i += 1) {
      await joinWaitlist(
        { email: `burst${i}@gmail.com`, consent: true },
        "203.0.113.99",
        deps,
      );
    }

    await expect(
      joinWaitlist({ email: "burst9@gmail.com", consent: true }, "203.0.113.99", deps),
    ).rejects.toThrowError(RateLimitError);
  });

  it("validates HTTP POST /api/waitlist route responses for valid, invalid, duplicate, and missing-consent payloads", async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "pg-waitlist-test-"));
    tempDirs.push(tempDir);
    const prevCwd = process.cwd();
    process.chdir(tempDir);

    try {
      // 1. Missing consent -> 400
      const missingConsentReq = new NextRequest("http://localhost:3000/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.1" },
        body: JSON.stringify({ email: "routeuser@gmail.com", consent: false }),
      });
      const missingConsentRes = await joinWaitlistRoute(missingConsentReq);
      expect(missingConsentRes.status).toBe(400);

      // 2. Invalid email -> 400
      const invalidEmailReq = new NextRequest("http://localhost:3000/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.2" },
        body: JSON.stringify({ email: "bad-email", consent: true }),
      });
      const invalidEmailRes = await joinWaitlistRoute(invalidEmailReq);
      expect(invalidEmailRes.status).toBe(400);

      // 3. Valid signup -> 201
      const validReq = new NextRequest("http://localhost:3000/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.3" },
        body: JSON.stringify({
          email: "RouteUser@gmail.com",
          consent: true,
          signupSource: "hero",
        }),
      });
      const validRes = await joinWaitlistRoute(validReq);
      expect(validRes.status).toBe(201);
      const validBody = (await validRes.json()) as {
        ok: boolean;
        outcome: string;
        devConfirmUrl?: string;
      };
      expect(validBody.ok).toBe(true);
      expect(validBody.outcome).toBe("pending_sent");
      expect(validBody.devConfirmUrl).toContain("/waitlist/confirm?token=");

      // Confirm via token, then verify duplicate returns 200 already_confirmed
      const confirmToken = extractToken(validBody.devConfirmUrl!);
      const confirmOutcome = await confirmWaitlistToken(confirmToken);
      expect(confirmOutcome.ok).toBe(true);

      const dupReq = new NextRequest("http://localhost:3000/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.4" },
        body: JSON.stringify({
          email: "routeuser@gmail.com",
          consent: true,
          signupSource: "bottom_cta",
        }),
      });
      const dupRes = await joinWaitlistRoute(dupReq);
      expect(dupRes.status).toBe(200);
      const dupBody = (await dupRes.json()) as { ok: boolean; outcome: string };
      expect(dupBody.ok).toBe(true);
      expect(dupBody.outcome).toBe("already_confirmed");
    } finally {
      process.chdir(prevCwd);
    }
  });
});

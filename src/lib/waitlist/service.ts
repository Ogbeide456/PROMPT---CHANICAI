import { getServerEnv, hasSmtpConfig } from "@/lib/env";
import { getEmailTransport } from "@/lib/email/waitlistEmail";
import { getWaitlistRepository } from "@/lib/waitlist/repository";
import { addHoursIso, generateRawToken, hashIdentifier, hashToken } from "@/lib/waitlist/tokens";
import type {
  ConfirmTokenResult,
  EmailTransport,
  JoinWaitlistResult,
  UnsubscribeResult,
  WaitlistRepository,
} from "@/lib/waitlist/types";
import {
  joinWaitlistSchema,
  POLICY_VERSION,
  unsubscribeRequestSchema,
} from "@/lib/waitlist/validation";

export class RateLimitError extends Error {
  constructor(message = "Too many attempts. Please wait a few minutes and try again.") {
    super(message);
    this.name = "RateLimitError";
  }
}

export class ValidationError extends Error {
  public readonly fieldErrors: Record<string, string>;

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ValidationError";
    this.fieldErrors = fieldErrors;
  }
}

export interface WaitlistServiceDeps {
  repository?: WaitlistRepository;
  emailTransport?: EmailTransport;
  siteUrl?: string;
  tokenSecret?: string;
  isProduction?: boolean;
}

function getDeps(overrides: WaitlistServiceDeps = {}) {
  const env = getServerEnv();
  return {
    repository: overrides.repository ?? getWaitlistRepository(),
    emailTransport: overrides.emailTransport ?? getEmailTransport(),
    siteUrl: overrides.siteUrl ?? env.siteUrl,
    tokenSecret: overrides.tokenSecret ?? env.waitlistTokenSecret,
    isProduction: overrides.isProduction ?? env.isProduction,
  };
}

export async function joinWaitlist(
  rawBody: unknown,
  clientIp: string,
  depsOverrides: WaitlistServiceDeps = {},
): Promise<JoinWaitlistResult> {
  const parsed = joinWaitlistSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Please check your form details.",
      fieldErrors,
    );
  }

  const { email, honeypot, signupSource } = parsed.data;

  // Silent drop when bot honeypot is populated (FR-106)
  if (honeypot.trim().length > 0) {
    return {
      ok: true,
      outcome: "honeypot_ignored",
      message: "Check your inbox — we sent you a PromptChanic waitlist confirmation email.",
    };
  }

  const { repository, emailTransport, siteUrl, tokenSecret, isProduction } = getDeps(depsOverrides);

  const ipAllowed = await repository.consumeRateLimit(
    `wl:ip:${hashIdentifier(clientIp, tokenSecret)}`,
    8,
    15 * 60,
  );
  if (!ipAllowed) {
    throw new RateLimitError();
  }

  const emailAllowed = await repository.consumeRateLimit(
    `wl:email:${hashIdentifier(email, tokenSecret)}`,
    4,
    15 * 60,
  );
  if (!emailAllowed) {
    throw new RateLimitError("Too many requests for this email. Please check your inbox or wait.");
  }

  const existing = await repository.findSubscriberByEmail(email);

  // Privacy-preserving duplicate handling for already confirmed users (FR-105)
  if (existing && existing.status === "confirmed") {
    return {
      ok: true,
      outcome: "already_confirmed",
      message:
        "You're already confirmed on the PromptChanic waitlist. We'll notify you as soon as Phase 2 launches.",
    };
  }

  const nowIso = new Date().toISOString();
  const subscriber = existing
    ? await repository.updateSubscriber(existing.id, {
        status: "pending",
        consentGiven: true,
        consentTimestamp: nowIso,
        consentPolicyVersion: POLICY_VERSION,
        signupSource,
        unsubscribedAt: null,
      })
    : await repository.createSubscriber({
        email,
        status: "pending",
        consentGiven: true,
        consentTimestamp: nowIso,
        consentPolicyVersion: POLICY_VERSION,
        signupSource,
      });

  await repository.invalidateUnusedTokens(subscriber.id, "confirm_waitlist");
  await repository.invalidateUnusedTokens(subscriber.id, "unsubscribe_waitlist");

  const rawConfirmToken = generateRawToken();
  const rawUnsubscribeToken = generateRawToken();

  await repository.createToken({
    subscriberId: subscriber.id,
    tokenHash: hashToken(rawConfirmToken, tokenSecret),
    purpose: "confirm_waitlist",
    expiresAt: addHoursIso(48),
  });

  await repository.createToken({
    subscriberId: subscriber.id,
    tokenHash: hashToken(rawUnsubscribeToken, tokenSecret),
    purpose: "unsubscribe_waitlist",
    expiresAt: addHoursIso(24 * 30),
  });

  const confirmUrl = `${siteUrl}/waitlist/confirm?token=${encodeURIComponent(rawConfirmToken)}`;
  const unsubscribeUrl = `${siteUrl}/waitlist/unsubscribe?token=${encodeURIComponent(rawUnsubscribeToken)}`;

  await emailTransport.sendWaitlistWelcome({
    to: subscriber.email,
    confirmUrl,
    unsubscribeUrl,
  });

  return {
    ok: true,
    outcome: "pending_sent",
    message:
      "You just joined the PromptChanic waitlist! Check your inbox (including Gmail Promotions or Spam) and click the link to confirm your spot.",
    ...(isProduction || hasSmtpConfig() ? {} : { devConfirmUrl: confirmUrl }),
  };
}

export async function confirmWaitlistToken(
  rawToken: string,
  depsOverrides: WaitlistServiceDeps = {},
): Promise<ConfirmTokenResult> {
  const trimmed = rawToken.trim();
  if (!trimmed) {
    return {
      ok: false,
      status: "invalid",
      message: "This confirmation link is invalid or incomplete.",
    };
  }

  const { repository, tokenSecret } = getDeps(depsOverrides);
  const token = await repository.findTokenByHash(
    hashToken(trimmed, tokenSecret),
    "confirm_waitlist",
  );

  if (!token) {
    return {
      ok: false,
      status: "invalid",
      message: "This confirmation link is invalid or has already been replaced.",
    };
  }

  const subscriber = await repository.findSubscriberById(token.subscriberId);
  if (!subscriber) {
    return {
      ok: false,
      status: "invalid",
      message: "No matching waitlist entry was found for this confirmation link.",
    };
  }

  if (subscriber.status === "confirmed") {
    return {
      ok: true,
      status: "already_confirmed",
      message: "Your email is already confirmed on the PromptChanic waitlist.",
    };
  }

  if (token.usedAt !== null) {
    return {
      ok: false,
      status: "invalid",
      message: "This confirmation link has already been used.",
    };
  }

  if (new Date(token.expiresAt).getTime() < Date.now()) {
    return {
      ok: false,
      status: "expired",
      message: "This confirmation link expired. Re-enter your email on the home page to get a new one.",
    };
  }

  await repository.markTokenUsed(token.id);
  await repository.updateSubscriber(subscriber.id, {
    status: "confirmed",
    confirmedAt: new Date().toISOString(),
    unsubscribedAt: null,
  });

  return {
    ok: true,
    status: "confirmed",
    message: "You're confirmed on the PromptChanic waitlist! We will notify you when the full app launches.",
  };
}

export async function requestUnsubscribe(
  rawBody: unknown,
  clientIp: string,
  depsOverrides: WaitlistServiceDeps = {},
): Promise<{ ok: true; message: string }> {
  const parsed = unsubscribeRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Please enter a valid email address.",
      { email: parsed.error.issues[0]?.message ?? "Please enter a valid email address." },
    );
  }

  const { email, honeypot } = parsed.data;
  const neutralResponse = {
    ok: true as const,
    message:
      "If that email address is on the PromptChanic waitlist, we have sent a one-click unsubscribe link.",
  };

  if (honeypot.trim().length > 0) {
    return neutralResponse;
  }

  const { repository, emailTransport, siteUrl, tokenSecret } = getDeps(depsOverrides);
  const ipAllowed = await repository.consumeRateLimit(
    `unsub:ip:${hashIdentifier(clientIp, tokenSecret)}`,
    6,
    15 * 60,
  );
  if (!ipAllowed) {
    throw new RateLimitError();
  }

  const subscriber = await repository.findSubscriberByEmail(email);
  if (!subscriber || subscriber.status === "unsubscribed") {
    return neutralResponse;
  }

  await repository.invalidateUnusedTokens(subscriber.id, "unsubscribe_waitlist");
  const rawToken = generateRawToken();
  await repository.createToken({
    subscriberId: subscriber.id,
    tokenHash: hashToken(rawToken, tokenSecret),
    purpose: "unsubscribe_waitlist",
    expiresAt: addHoursIso(24),
  });

  const unsubscribeUrl = `${siteUrl}/waitlist/unsubscribe?token=${encodeURIComponent(rawToken)}`;
  await emailTransport.sendUnsubscribeLink({
    to: subscriber.email,
    unsubscribeUrl,
  });

  return neutralResponse;
}

export async function unsubscribeByToken(
  rawToken: string,
  depsOverrides: WaitlistServiceDeps = {},
): Promise<UnsubscribeResult> {
  const trimmed = rawToken.trim();
  if (!trimmed) {
    return {
      ok: false,
      status: "invalid",
      message: "This unsubscribe link is invalid or incomplete.",
    };
  }

  const { repository, tokenSecret } = getDeps(depsOverrides);
  const token = await repository.findTokenByHash(
    hashToken(trimmed, tokenSecret),
    "unsubscribe_waitlist",
  );

  if (!token) {
    return {
      ok: false,
      status: "invalid",
      message: "This unsubscribe link is invalid or has expired.",
    };
  }

  const subscriber = await repository.findSubscriberById(token.subscriberId);
  if (!subscriber) {
    return {
      ok: false,
      status: "invalid",
      message: "No matching waitlist record was found.",
    };
  }

  if (subscriber.status === "unsubscribed") {
    return {
      ok: true,
      status: "already_unsubscribed",
      message: "This email address is already unsubscribed from PromptChanic waitlist updates.",
    };
  }

  if (new Date(token.expiresAt).getTime() < Date.now()) {
    return {
      ok: false,
      status: "expired",
      message: "This unsubscribe link has expired. Enter your email below to request a new link.",
    };
  }

  await repository.markTokenUsed(token.id);
  await repository.updateSubscriber(subscriber.id, {
    status: "unsubscribed",
    unsubscribedAt: new Date().toISOString(),
  });

  return {
    ok: true,
    status: "unsubscribed",
    message: "You have been unsubscribed from the PromptChanic waitlist and will not receive launch emails.",
  };
}

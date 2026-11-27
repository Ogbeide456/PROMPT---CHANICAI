export type WaitlistStatus = "pending" | "confirmed" | "unsubscribed";

export type TokenPurpose = "confirm_waitlist" | "unsubscribe_waitlist";

export interface WaitlistSubscriber {
  id: string;
  email: string;
  status: WaitlistStatus;
  consentGiven: boolean;
  consentTimestamp: string;
  consentPolicyVersion: string;
  signupSource: string;
  createdAt: string;
  confirmedAt: string | null;
  unsubscribedAt: string | null;
  launchNotifiedAt: string | null;
}

export interface WaitlistToken {
  id: string;
  subscriberId: string;
  tokenHash: string;
  purpose: TokenPurpose;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface UpsertSubscriberInput {
  email: string;
  status: WaitlistStatus;
  consentGiven: boolean;
  consentTimestamp: string;
  consentPolicyVersion: string;
  signupSource: string;
}

export interface CreateTokenInput {
  subscriberId: string;
  tokenHash: string;
  purpose: TokenPurpose;
  expiresAt: string;
}

export interface WaitlistRepository {
  findSubscriberByEmail(email: string): Promise<WaitlistSubscriber | null>;
  findSubscriberById(id: string): Promise<WaitlistSubscriber | null>;
  createSubscriber(input: UpsertSubscriberInput): Promise<WaitlistSubscriber>;
  updateSubscriber(
    id: string,
    patch: Partial<Omit<WaitlistSubscriber, "id" | "email" | "createdAt">>,
  ): Promise<WaitlistSubscriber>;
  invalidateUnusedTokens(subscriberId: string, purpose: TokenPurpose): Promise<void>;
  createToken(input: CreateTokenInput): Promise<WaitlistToken>;
  findTokenByHash(tokenHash: string, purpose: TokenPurpose): Promise<WaitlistToken | null>;
  markTokenUsed(tokenId: string): Promise<void>;
  consumeRateLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean>;
}

export interface WaitlistEmailPayload {
  to: string;
  confirmUrl?: string;
  unsubscribeUrl: string;
}

export interface EmailTransport {
  sendWaitlistWelcome(payload: WaitlistEmailPayload & { confirmUrl: string }): Promise<void>;
  sendUnsubscribeLink(payload: WaitlistEmailPayload): Promise<void>;
}

export interface JoinWaitlistResult {
  ok: true;
  outcome: "pending_sent" | "already_confirmed" | "honeypot_ignored";
  message: string;
  devConfirmUrl?: string;
}

export interface ConfirmTokenResult {
  ok: boolean;
  status: "confirmed" | "already_confirmed" | "expired" | "invalid";
  message: string;
}

export interface UnsubscribeResult {
  ok: boolean;
  status: "unsubscribed" | "already_unsubscribed" | "expired" | "invalid";
  message: string;
}

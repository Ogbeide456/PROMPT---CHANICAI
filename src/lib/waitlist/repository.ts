import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnv, hasSupabaseConfig } from "@/lib/env";
import type {
  CreateTokenInput,
  TokenPurpose,
  UpsertSubscriberInput,
  WaitlistRepository,
  WaitlistStatus,
  WaitlistSubscriber,
  WaitlistToken,
} from "./types";

interface DbSubscriberRow {
  id: string;
  email: string;
  status: WaitlistStatus;
  consent_given: boolean;
  consent_timestamp: string;
  consent_policy_version: string;
  signup_source: string;
  created_at: string;
  confirmed_at: string | null;
  unsubscribed_at: string | null;
  launch_notified_at: string | null;
}

interface DbTokenRow {
  id: string;
  subscriber_id: string;
  token_hash: string;
  purpose: TokenPurpose;
  expires_at: string;
  used_at: string | null;
  created_at: string;
}

interface RateLimitEntry {
  windowStart: string;
  requestCount: number;
}

interface LocalStoreData {
  subscribers: WaitlistSubscriber[];
  tokens: WaitlistToken[];
  rateLimits: Record<string, RateLimitEntry>;
}

function mapSubscriber(row: DbSubscriberRow): WaitlistSubscriber {
  return {
    id: row.id,
    email: row.email,
    status: row.status,
    consentGiven: row.consent_given,
    consentTimestamp: row.consent_timestamp,
    consentPolicyVersion: row.consent_policy_version,
    signupSource: row.signup_source,
    createdAt: row.created_at,
    confirmedAt: row.confirmed_at,
    unsubscribedAt: row.unsubscribed_at,
    launchNotifiedAt: row.launch_notified_at,
  };
}

function mapToken(row: DbTokenRow): WaitlistToken {
  return {
    id: row.id,
    subscriberId: row.subscriber_id,
    tokenHash: row.token_hash,
    purpose: row.purpose,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
    createdAt: row.created_at,
  };
}

export class InMemoryWaitlistRepository implements WaitlistRepository {
  public subscribers: WaitlistSubscriber[] = [];
  public tokens: WaitlistToken[] = [];
  public rateLimits: Record<string, RateLimitEntry> = {};

  async findSubscriberByEmail(email: string): Promise<WaitlistSubscriber | null> {
    return this.subscribers.find((item) => item.email === email) ?? null;
  }

  async findSubscriberById(id: string): Promise<WaitlistSubscriber | null> {
    return this.subscribers.find((item) => item.id === id) ?? null;
  }

  async createSubscriber(input: UpsertSubscriberInput): Promise<WaitlistSubscriber> {
    const now = new Date().toISOString();
    const subscriber: WaitlistSubscriber = {
      id: crypto.randomUUID(),
      email: input.email,
      status: input.status,
      consentGiven: input.consentGiven,
      consentTimestamp: input.consentTimestamp,
      consentPolicyVersion: input.consentPolicyVersion,
      signupSource: input.signupSource,
      createdAt: now,
      confirmedAt: null,
      unsubscribedAt: null,
      launchNotifiedAt: null,
    };
    this.subscribers.push(subscriber);
    return subscriber;
  }

  async updateSubscriber(
    id: string,
    patch: Partial<Omit<WaitlistSubscriber, "id" | "email" | "createdAt">>,
  ): Promise<WaitlistSubscriber> {
    const index = this.subscribers.findIndex((item) => item.id === id);
    if (index === -1) throw new Error("Subscriber not found.");
    const updated: WaitlistSubscriber = { ...this.subscribers[index], ...patch };
    this.subscribers[index] = updated;
    return updated;
  }

  async invalidateUnusedTokens(subscriberId: string, purpose: TokenPurpose): Promise<void> {
    const now = new Date().toISOString();
    this.tokens = this.tokens.map((token) =>
      token.subscriberId === subscriberId && token.purpose === purpose && token.usedAt === null
        ? { ...token, usedAt: now }
        : token,
    );
  }

  async createToken(input: CreateTokenInput): Promise<WaitlistToken> {
    const token: WaitlistToken = {
      id: crypto.randomUUID(),
      subscriberId: input.subscriberId,
      tokenHash: input.tokenHash,
      purpose: input.purpose,
      expiresAt: input.expiresAt,
      usedAt: null,
      createdAt: new Date().toISOString(),
    };
    this.tokens.push(token);
    return token;
  }

  async findTokenByHash(tokenHash: string, purpose: TokenPurpose): Promise<WaitlistToken | null> {
    return (
      this.tokens.find((token) => token.tokenHash === tokenHash && token.purpose === purpose) ?? null
    );
  }

  async markTokenUsed(tokenId: string): Promise<void> {
    const now = new Date().toISOString();
    this.tokens = this.tokens.map((token) =>
      token.id === tokenId ? { ...token, usedAt: now } : token,
    );
  }

  async consumeRateLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
    const nowMs = Date.now();
    const existing = this.rateLimits[key];

    if (!existing || nowMs - new Date(existing.windowStart).getTime() >= windowSeconds * 1000) {
      this.rateLimits[key] = {
        windowStart: new Date(nowMs).toISOString(),
        requestCount: 1,
      };
      return true;
    }

    if (existing.requestCount >= maxRequests) {
      return false;
    }

    existing.requestCount += 1;
    return true;
  }
}

export class LocalFileWaitlistRepository implements WaitlistRepository {
  private readonly filePath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(filePath = path.join(process.cwd(), ".data", "waitlist.json")) {
    this.filePath = filePath;
  }

  private async readStore(): Promise<LocalStoreData> {
    try {
      const raw = await fs.readFile(this.filePath, "utf-8");
      const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
      return {
        subscribers: parsed.subscribers ?? [],
        tokens: parsed.tokens ?? [],
        rateLimits: parsed.rateLimits ?? {},
      };
    } catch {
      return { subscribers: [], tokens: [], rateLimits: {} };
    }
  }

  private async withWriteLock<T>(fn: (store: LocalStoreData) => T): Promise<T> {
    const operation = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const result = fn(store);
      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await fs.writeFile(this.filePath, JSON.stringify(store, null, 2), "utf-8");
      return result;
    });
    this.writeQueue = operation.then(
      () => undefined,
      () => undefined,
    );
    return operation;
  }

  async findSubscriberByEmail(email: string): Promise<WaitlistSubscriber | null> {
    const store = await this.readStore();
    return store.subscribers.find((item) => item.email === email) ?? null;
  }

  async findSubscriberById(id: string): Promise<WaitlistSubscriber | null> {
    const store = await this.readStore();
    return store.subscribers.find((item) => item.id === id) ?? null;
  }

  async createSubscriber(input: UpsertSubscriberInput): Promise<WaitlistSubscriber> {
    return this.withWriteLock((store) => {
      const subscriber: WaitlistSubscriber = {
        id: crypto.randomUUID(),
        email: input.email,
        status: input.status,
        consentGiven: input.consentGiven,
        consentTimestamp: input.consentTimestamp,
        consentPolicyVersion: input.consentPolicyVersion,
        signupSource: input.signupSource,
        createdAt: new Date().toISOString(),
        confirmedAt: null,
        unsubscribedAt: null,
        launchNotifiedAt: null,
      };
      store.subscribers.push(subscriber);
      return subscriber;
    });
  }

  async updateSubscriber(
    id: string,
    patch: Partial<Omit<WaitlistSubscriber, "id" | "email" | "createdAt">>,
  ): Promise<WaitlistSubscriber> {
    return this.withWriteLock((store) => {
      const index = store.subscribers.findIndex((item) => item.id === id);
      if (index === -1) throw new Error("Subscriber not found.");
      const updated: WaitlistSubscriber = { ...store.subscribers[index], ...patch };
      store.subscribers[index] = updated;
      return updated;
    });
  }

  async invalidateUnusedTokens(subscriberId: string, purpose: TokenPurpose): Promise<void> {
    await this.withWriteLock((store) => {
      const now = new Date().toISOString();
      store.tokens = store.tokens.map((token) =>
        token.subscriberId === subscriberId && token.purpose === purpose && token.usedAt === null
          ? { ...token, usedAt: now }
          : token,
      );
    });
  }

  async createToken(input: CreateTokenInput): Promise<WaitlistToken> {
    return this.withWriteLock((store) => {
      const token: WaitlistToken = {
        id: crypto.randomUUID(),
        subscriberId: input.subscriberId,
        tokenHash: input.tokenHash,
        purpose: input.purpose,
        expiresAt: input.expiresAt,
        usedAt: null,
        createdAt: new Date().toISOString(),
      };
      store.tokens.push(token);
      return token;
    });
  }

  async findTokenByHash(tokenHash: string, purpose: TokenPurpose): Promise<WaitlistToken | null> {
    const store = await this.readStore();
    return (
      store.tokens.find((token) => token.tokenHash === tokenHash && token.purpose === purpose) ??
      null
    );
  }

  async markTokenUsed(tokenId: string): Promise<void> {
    await this.withWriteLock((store) => {
      const now = new Date().toISOString();
      store.tokens = store.tokens.map((token) =>
        token.id === tokenId ? { ...token, usedAt: now } : token,
      );
    });
  }

  async consumeRateLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
    return this.withWriteLock((store) => {
      const nowMs = Date.now();
      const existing = store.rateLimits[key];

      if (!existing || nowMs - new Date(existing.windowStart).getTime() >= windowSeconds * 1000) {
        store.rateLimits[key] = {
          windowStart: new Date(nowMs).toISOString(),
          requestCount: 1,
        };
        return true;
      }

      if (existing.requestCount >= maxRequests) {
        return false;
      }

      existing.requestCount += 1;
      return true;
    });
  }
}

export class SupabaseWaitlistRepository implements WaitlistRepository {
  private readonly client: SupabaseClient;

  constructor(supabaseUrl: string, serviceRoleKey: string) {
    this.client = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  async findSubscriberByEmail(email: string): Promise<WaitlistSubscriber | null> {
    const { data, error } = await this.client
      .from("waitlist_subscribers")
      .select("*")
      .eq("email", email)
      .maybeSingle<DbSubscriberRow>();

    if (error) throw new Error(`Supabase findSubscriberByEmail failed: ${error.message}`);
    return data ? mapSubscriber(data) : null;
  }

  async findSubscriberById(id: string): Promise<WaitlistSubscriber | null> {
    const { data, error } = await this.client
      .from("waitlist_subscribers")
      .select("*")
      .eq("id", id)
      .maybeSingle<DbSubscriberRow>();

    if (error) throw new Error(`Supabase findSubscriberById failed: ${error.message}`);
    return data ? mapSubscriber(data) : null;
  }

  async createSubscriber(input: UpsertSubscriberInput): Promise<WaitlistSubscriber> {
    const { data, error } = await this.client
      .from("waitlist_subscribers")
      .insert({
        email: input.email,
        status: input.status,
        consent_given: input.consentGiven,
        consent_timestamp: input.consentTimestamp,
        consent_policy_version: input.consentPolicyVersion,
        signup_source: input.signupSource,
      })
      .select("*")
      .single<DbSubscriberRow>();

    if (error || !data) {
      throw new Error(`Supabase createSubscriber failed: ${error?.message ?? "No row returned"}`);
    }
    return mapSubscriber(data);
  }

  async updateSubscriber(
    id: string,
    patch: Partial<Omit<WaitlistSubscriber, "id" | "email" | "createdAt">>,
  ): Promise<WaitlistSubscriber> {
    const dbPatch: Record<string, unknown> = {};
    if (patch.status !== undefined) dbPatch.status = patch.status;
    if (patch.consentGiven !== undefined) dbPatch.consent_given = patch.consentGiven;
    if (patch.consentTimestamp !== undefined) dbPatch.consent_timestamp = patch.consentTimestamp;
    if (patch.consentPolicyVersion !== undefined) {
      dbPatch.consent_policy_version = patch.consentPolicyVersion;
    }
    if (patch.signupSource !== undefined) dbPatch.signup_source = patch.signupSource;
    if (patch.confirmedAt !== undefined) dbPatch.confirmed_at = patch.confirmedAt;
    if (patch.unsubscribedAt !== undefined) dbPatch.unsubscribed_at = patch.unsubscribedAt;
    if (patch.launchNotifiedAt !== undefined) dbPatch.launch_notified_at = patch.launchNotifiedAt;

    const { data, error } = await this.client
      .from("waitlist_subscribers")
      .update(dbPatch)
      .eq("id", id)
      .select("*")
      .single<DbSubscriberRow>();

    if (error || !data) {
      throw new Error(`Supabase updateSubscriber failed: ${error?.message ?? "No row returned"}`);
    }
    return mapSubscriber(data);
  }

  async invalidateUnusedTokens(subscriberId: string, purpose: TokenPurpose): Promise<void> {
    const { error } = await this.client
      .from("waitlist_tokens")
      .update({ used_at: new Date().toISOString() })
      .eq("subscriber_id", subscriberId)
      .eq("purpose", purpose)
      .is("used_at", null);

    if (error) throw new Error(`Supabase invalidateUnusedTokens failed: ${error.message}`);
  }

  async createToken(input: CreateTokenInput): Promise<WaitlistToken> {
    const { data, error } = await this.client
      .from("waitlist_tokens")
      .insert({
        subscriber_id: input.subscriberId,
        token_hash: input.tokenHash,
        purpose: input.purpose,
        expires_at: input.expiresAt,
      })
      .select("*")
      .single<DbTokenRow>();

    if (error || !data) {
      throw new Error(`Supabase createToken failed: ${error?.message ?? "No row returned"}`);
    }
    return mapToken(data);
  }

  async findTokenByHash(tokenHash: string, purpose: TokenPurpose): Promise<WaitlistToken | null> {
    const { data, error } = await this.client
      .from("waitlist_tokens")
      .select("*")
      .eq("token_hash", tokenHash)
      .eq("purpose", purpose)
      .maybeSingle<DbTokenRow>();

    if (error) throw new Error(`Supabase findTokenByHash failed: ${error.message}`);
    return data ? mapToken(data) : null;
  }

  async markTokenUsed(tokenId: string): Promise<void> {
    const { error } = await this.client
      .from("waitlist_tokens")
      .update({ used_at: new Date().toISOString() })
      .eq("id", tokenId);

    if (error) throw new Error(`Supabase markTokenUsed failed: ${error.message}`);
  }

  async consumeRateLimit(key: string, maxRequests: number, windowSeconds: number): Promise<boolean> {
    const now = new Date();
    const { data, error } = await this.client
      .from("api_rate_limits")
      .select("key, window_start, request_count")
      .eq("key", key)
      .maybeSingle<{ key: string; window_start: string; request_count: number }>();

    if (error) throw new Error(`Supabase rate limit read failed: ${error.message}`);

    if (!data || now.getTime() - new Date(data.window_start).getTime() >= windowSeconds * 1000) {
      const { error: upsertError } = await this.client.from("api_rate_limits").upsert({
        key,
        window_start: now.toISOString(),
        request_count: 1,
      });
      if (upsertError) throw new Error(`Supabase rate limit upsert failed: ${upsertError.message}`);
      return true;
    }

    if (data.request_count >= maxRequests) {
      return false;
    }

    const { error: updateError } = await this.client
      .from("api_rate_limits")
      .update({ request_count: data.request_count + 1 })
      .eq("key", key);
    if (updateError) throw new Error(`Supabase rate limit update failed: ${updateError.message}`);
    return true;
  }
}

let cachedLocalRepo: LocalFileWaitlistRepository | null = null;

export function getWaitlistRepository(): WaitlistRepository {
  const env = getServerEnv();
  if (hasSupabaseConfig(env)) {
    return new SupabaseWaitlistRepository(env.supabaseUrl!, env.supabaseServiceRoleKey!);
  }

  if (env.isProduction && process.env.ALLOW_LOCAL_WAITLIST_FALLBACK !== "true") {
    throw new Error(
      "Supabase environment variables (SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY) are required in production.",
    );
  }

  if (!cachedLocalRepo) {
    cachedLocalRepo = new LocalFileWaitlistRepository();
  }
  return cachedLocalRepo;
}

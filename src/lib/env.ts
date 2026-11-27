export interface PublicEnv {
  siteUrl: string;
  posthogKey: string | undefined;
  posthogHost: string;
}

export interface ServerEnv extends PublicEnv {
  supabaseUrl: string | undefined;
  supabaseServiceRoleKey: string | undefined;
  smtpHost: string | undefined;
  smtpPort: string | undefined;
  smtpSecure: string | undefined;
  smtpUser: string | undefined;
  smtpPassword: string | undefined;
  waitlistFromEmail: string | undefined;
  waitlistTokenSecret: string;
  isProduction: boolean;
}

function normalizeSiteUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (!value) return "http://localhost:3000";
  return value.endsWith("/") ? value.slice(0, -1) : value;
}

export function getPublicEnv(): PublicEnv {
  return {
    siteUrl: normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
    posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || undefined,
    posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com",
  };
}

export function getServerEnv(): ServerEnv {
  const isProduction = process.env.NODE_ENV === "production";
  const secret = process.env.WAITLIST_TOKEN_SECRET?.trim();

  if (isProduction && (!secret || secret.length < 16)) {
    throw new Error("WAITLIST_TOKEN_SECRET must be set (min 16 characters) in production.");
  }

  return {
    ...getPublicEnv(),
    supabaseUrl: process.env.SUPABASE_URL?.trim() || undefined,
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || undefined,
    smtpHost: process.env.SMTP_HOST?.trim() || undefined,
    smtpPort: process.env.SMTP_PORT?.trim() || undefined,
    smtpSecure: process.env.SMTP_SECURE?.trim() || undefined,
    smtpUser: process.env.SMTP_USER?.trim() || undefined,
    smtpPassword: process.env.SMTP_PASSWORD?.trim() || undefined,
    waitlistFromEmail: process.env.WAITLIST_FROM_EMAIL?.trim() || undefined,
    waitlistTokenSecret: secret || "dev-only-prompt-guru-waitlist-token-secret",
    isProduction,
  };
}

export function hasSupabaseConfig(env = getServerEnv()): boolean {
  return Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
}

export function hasSmtpConfig(env = getServerEnv()): boolean {
  return Boolean(
    env.smtpHost &&
      env.smtpPort &&
      env.smtpUser &&
      env.smtpPassword &&
      env.waitlistFromEmail,
  );
}

export function hasAnySmtpConfig(env = getServerEnv()): boolean {
  return Boolean(
    env.smtpHost ||
      env.smtpPort ||
      env.smtpSecure ||
      env.smtpUser ||
      env.smtpPassword ||
      env.waitlistFromEmail,
  );
}

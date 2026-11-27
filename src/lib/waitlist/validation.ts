import { z } from "zod";

const EMAIL_PATTERN =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export const POLICY_VERSION = "v1.0-template";

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function sanitizeSignupSource(raw?: string): string {
  if (!raw) return "hero";
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
  return cleaned.slice(0, 64) || "hero";
}

export const joinWaitlistSchema = z.object({
  email: z
    .string({
      required_error: "Please enter your email address.",
      invalid_type_error: "Please enter your email address.",
    })
    .transform(normalizeEmail)
    .refine((value) => value.length > 0, "Please enter your email address.")
    .refine((value) => value.length <= 254, "Email address must be 254 characters or fewer.")
    .refine((value) => EMAIL_PATTERN.test(value), "Please enter a valid email address."),
  consent: z
    .boolean({
      required_error: "Please confirm your consent before joining.",
      invalid_type_error: "Please confirm your consent before joining.",
    })
    .refine((value) => value === true, {
      message: "Please agree to the Terms of Use and Privacy Policy to join the waitlist.",
    }),
  honeypot: z.string().optional().default(""),
  signupSource: z.string().optional().transform(sanitizeSignupSource),
});

export const unsubscribeRequestSchema = z.object({
  email: z
    .string({
      required_error: "Please enter your email address.",
      invalid_type_error: "Please enter your email address.",
    })
    .transform(normalizeEmail)
    .refine((value) => value.length > 0, "Please enter your email address.")
    .refine((value) => value.length <= 254, "Email address must be 254 characters or fewer.")
    .refine((value) => EMAIL_PATTERN.test(value), "Please enter a valid email address."),
  honeypot: z.string().optional().default(""),
});

export type JoinWaitlistInput = z.infer<typeof joinWaitlistSchema>;
export type UnsubscribeRequestInput = z.infer<typeof unsubscribeRequestSchema>;

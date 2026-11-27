"use client";

import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useId, useState } from "react";
import { trackEvent } from "@/lib/analytics/posthog";

interface WaitlistFormProps {
  source: "hero" | "bottom_cta";
  id?: string;
}

interface WaitlistResponsePayload {
  ok: boolean;
  outcome?: "pending_sent" | "already_confirmed" | "honeypot_ignored";
  message: string;
  fieldErrors?: Record<string, string>;
  devConfirmUrl?: string;
}

export function WaitlistForm({ source, id }: WaitlistFormProps) {
  const emailId = useId();
  const consentId = useId();
  const errorId = useId();
  const statusId = useId();

  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successData, setSuccessData] = useState<WaitlistResponsePayload | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors({});
    setSuccessData(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFieldErrors({ email: "Please enter your email address." });
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (!consent) {
      setFieldErrors({
        consent: "Please agree to the Terms of Use and Privacy Policy to join the waitlist.",
      });
      setErrorMessage("Please confirm consent before joining the waitlist.");
      return;
    }

    setSubmitting(true);
    trackEvent("waitlist_submit_attempt", { source });

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          consent,
          honeypot,
          signupSource: source,
        }),
      });

      const payload = (await response.json()) as WaitlistResponsePayload;

      if (!response.ok || !payload.ok) {
        setFieldErrors(payload.fieldErrors ?? {});
        setErrorMessage(payload.message || "Could not complete your waitlist signup.");
        trackEvent("waitlist_submit_error", { source, status: response.status });
        return;
      }

      setSuccessData(payload);
      setEmail("");
      setConsent(false);
      trackEvent("waitlist_submit_success", {
        source,
        outcome: payload.outcome ?? "pending_sent",
      });
    } catch {
      setErrorMessage("Network error while joining the waitlist. Please try again.");
      trackEvent("waitlist_submit_error", { source, status: 0 });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      id={id}
      className="glow-border w-full rounded-2xl bg-card-gradient p-5 backdrop-blur-sm sm:p-6"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={`${emailId}-website`}>Leave this field blank</label>
          <input
            id={`${emailId}-website`}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor={emailId} className="sr-only">
              Email address
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-text-secondary"
                aria-hidden="true"
              />
              <input
                id={emailId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                disabled={submitting}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your Gmail or work email..."
                aria-invalid={Boolean(fieldErrors.email || errorMessage)}
                aria-describedby={errorMessage ? errorId : undefined}
                className={`min-h-[48px] w-full rounded-lg border bg-bg-primary pr-4 pl-10 text-base text-text-primary placeholder:text-text-secondary/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary disabled:cursor-not-allowed disabled:opacity-60 ${fieldErrors.email ? "border-status-error" : "border-border"
                  }`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-base font-semibold text-accent-foreground transition-all hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Joining...</span>
              </>
            ) : (
              <>
                <span>Join Waitlist</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>

        <div className="flex items-start gap-3">
          <input
            id={consentId}
            name="consent"
            type="checkbox"
            checked={consent}
            disabled={submitting}
            onChange={(e) => setConsent(e.target.checked)}
            aria-invalid={Boolean(fieldErrors.consent)}
            aria-describedby={errorMessage ? errorId : undefined}
            className={`mt-1 h-4 w-4 shrink-0 rounded border bg-bg-primary accent-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${fieldErrors.consent ? "border-status-error" : "border-border"
              }`}
          />
          <label htmlFor={consentId} className="text-left text-xs leading-relaxed text-text-secondary sm:text-sm">
            Send me my waitlist confirmation &amp; launch invite. I agree to the{" "}
            <Link href="/terms" className="font-medium text-accent-light underline underline-offset-2">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-accent-light underline underline-offset-2">
              Privacy Policy
            </Link>
            . Unsubscribe anytime.
          </label>
        </div>

        {errorMessage ? (
          <div
            id={errorId}
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-status-error/50 bg-status-error-surface px-4 py-3 text-left text-sm text-status-error"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        {successData ? (
          <div
            id={statusId}
            role="status"
            aria-live="polite"
            className="space-y-2 rounded-lg border border-status-success/50 bg-status-success-surface px-4 py-3 text-left text-sm"
          >
            <div className="flex items-start gap-2.5 text-status-success">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="font-medium">{successData.message}</p>
            </div>
            {successData.devConfirmUrl ? (
              <p className="pl-6 text-xs text-text-secondary">
                Local dev preview (no <code className="text-text-primary">SMTP_HOST</code> set):{" "}
                <Link
                  href={successData.devConfirmUrl.replace(/^https?:\/\/[^/]+/, "")}
                  className="font-semibold text-accent-light underline"
                >
                  Open confirmation link
                </Link>
              </p>
            ) : null}
          </div>
        ) : null}
      </form>
    </div>
  );
}

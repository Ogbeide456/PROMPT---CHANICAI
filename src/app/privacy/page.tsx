import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "PromptChanic Privacy Policy explaining waitlist data minimization, explicit consent, unsubscribe rights, and NDPA 2023 / GDPR principles.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="glow-border bg-card-gradient rounded-2xl p-6 sm:p-10">
        <header className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Logo variant="lg" />
            <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
              Privacy Policy
            </h1>
            <p className="text-sm text-text-secondary">
              Effective Date: [EFFECTIVE_DATE] • Controller: [COMPANY_NAME] • Contact:{" "}
              [PRIVACY_EMAIL]
            </p>
          </div>
          <Link
            href="/terms"
            className="text-sm font-medium text-accent-light underline underline-offset-4"
          >
            Read Terms of Use
          </Link>
        </header>

        <div className="space-y-8 text-sm leading-relaxed text-text-secondary sm:text-base">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              1. Overview &amp; Regulatory Alignment
            </h2>
            <p>
              This Privacy Policy describes how [COMPANY_NAME] (&quot;PromptChanic&quot;,
              &quot;we&quot;, &quot;us&quot;) collects and protects personal data in alignment with
              core principles of the Nigeria Data Protection Act (NDPA) 2023 and the General Data
              Protection Regulation (GDPR).
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              2. Data We Collect (Phase 1 Data Minimization)
            </h2>
            <p>During Phase 1 (Waitlist &amp; Validation), we collect only:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-text-primary">Email Address:</strong> Used to send your
                waitlist join/confirmation email and Phase 2 launch notification.
              </li>
              <li>
                <strong className="text-text-primary">Consent Proof Metadata:</strong> Your
                explicit unchecked-by-default opt-in confirmation, UTC timestamp, and policy version.
              </li>
              <li>
                <strong className="text-text-primary">Waitlist Status &amp; Attribution:</strong>{" "}
                Confirmation/unsubscribe timestamps and non-identifying form placement (for example,
                hero vs. bottom CTA).
              </li>
              <li>
                <strong className="text-text-primary">Security &amp; Analytics:</strong> Temporary
                hashed rate-limit keys against automated spam plus privacy-minimal cookieless
                page/conversion events.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              3. Lawful Basis &amp; Waitlist Communications
            </h2>
            <p>
              We process waitlist email addresses based on your explicit, freely given consent
              (NDPA 2023 Sections 25–26; GDPR Article 6(1)(a)), and apply legitimate interests for
              anti-bot security rate limiting and aggregated site analytics.
            </p>
            <p>
              Upon joining, we send a welcome email confirming you joined the waitlist along with a
              double opt-in verification link. Every email includes a one-click unsubscribe link, and
              you can also unsubscribe anytime via our{" "}
              <Link href="/unsubscribe" className="text-accent underline">
                Unsubscribe page
              </Link>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              4. Processors &amp; Data Retention
            </h2>
            <p>
              We do not sell your personal data. Phase 1 waitlist records are processed using vetted
              infrastructure providers (Supabase for managed PostgreSQL storage, SMTP email
              delivery through Nodemailer, PostHog in cookieless memory mode for analytics, and
              [HOSTING_PROVIDER] for web hosting).
            </p>
            <p>
              Unconfirmed waitlist records are scheduled for removal after [30–60 days — to be
              confirmed by founder]; confirmed waitlist emails are retained until launch notification
              completes plus [90 days], or deleted/suppressed promptly when you unsubscribe or
              request erasure.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-text-primary">
              5. Your Data Protection Rights
            </h2>
            <p>
              Subject to applicable law (including NDPA 2023 and GDPR), you have the right to be
              informed, access your personal data, request rectification or erasure, restrict or
              object to processing, request data portability, withdraw consent at any time, and lodge
              a complaint with the Nigeria Data Protection Commission (NDPC) or your supervisory
              authority.
            </p>
          </section>

          <section className="space-y-2 border-t border-border pt-6">
            <h2 className="text-lg font-semibold text-text-primary">6. Privacy Contact</h2>
            <p>
              To exercise your rights or ask privacy questions, contact [PRIVACY_EMAIL] or write to
              [COMPANY_NAME] at [COMPANY_ADDRESS].
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

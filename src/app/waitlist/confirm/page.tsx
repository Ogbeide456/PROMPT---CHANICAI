import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { confirmWaitlistToken } from "@/lib/waitlist/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirm Waitlist Spot",
  description: "Verify your email address to confirm your PromptChanic waitlist spot.",
};

interface ConfirmPageProps {
  searchParams: Promise<{ token?: string }>;
}

export default async function WaitlistConfirmPage({ searchParams }: ConfirmPageProps) {
  const { token = "" } = await searchParams;
  const result = await confirmWaitlistToken(token);

  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="glow-border bg-card-gradient space-y-6 rounded-2xl p-6 sm:p-8">
        <Logo variant="lg" />

        {result.ok ? (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-status-success/50 bg-status-success-surface px-3 py-1 text-xs font-semibold text-status-success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Confirmed</span>
            </div>
            <h1 className="text-2xl font-bold text-text-primary">
              You&apos;re Confirmed on the PromptChanic Waitlist!
            </h1>
            <p className="text-sm leading-relaxed text-text-secondary">{result.message}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-status-error/50 bg-status-error-surface px-3 py-1 text-xs font-semibold text-status-error">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>Confirmation Issue</span>
            </div>
            <h1 className="text-2xl font-bold text-text-primary">Could Not Confirm Link</h1>
            <p className="text-sm leading-relaxed text-text-secondary">{result.message}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 border-t border-border pt-5">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground transition-all hover:brightness-110"
          >
            Back to Home
          </Link>
          <Link
            href="/unsubscribe"
            className="text-sm font-medium text-accent-light underline underline-offset-4"
          >
            Unsubscribe anytime
          </Link>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { UnsubscribeRequestForm } from "@/components/waitlist/UnsubscribeRequestForm";

export const metadata: Metadata = {
  title: "Unsubscribe from Waitlist",
  description: "Request removal from PromptChanic waitlist and launch announcement emails.",
};

export default function UnsubscribePage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="glow-border bg-card-gradient space-y-6 rounded-2xl p-6 sm:p-8">
        <div className="space-y-3">
          <Logo variant="lg" />
          <h1 className="text-2xl font-bold text-text-primary">
            Unsubscribe from PromptChanic Waitlist
          </h1>
          <p className="text-sm leading-relaxed text-text-secondary">
            Enter your email below and we will send a one-click confirmation link to remove you
            from future waitlist and launch notifications.
          </p>
        </div>

        <UnsubscribeRequestForm />

        <div className="border-t border-border pt-4 text-sm">
          <Link href="/" className="font-medium text-accent-light underline underline-offset-4">
            Return to PromptChanic home page
          </Link>
        </div>
      </div>
    </div>
  );
}

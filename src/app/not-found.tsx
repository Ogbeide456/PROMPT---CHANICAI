import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 sm:px-6 sm:py-28">
      <div className="glow-border bg-card-gradient space-y-6 rounded-2xl p-6 text-center sm:p-8">
        <div className="flex justify-center">
          <Logo variant="lg" />
        </div>

        <div className="space-y-2">
          <p className="font-mono text-xs font-semibold tracking-wider text-accent-light uppercase">
            404 • Page Not Found
          </p>
          <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm text-text-secondary">
            The link may have moved or been mistyped. Return home to join the PromptChanic waitlist.
          </p>
        </div>

        <div>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground transition-all hover:brightness-110"
          >
            Back to PromptChanic
          </Link>
        </div>
      </div>
    </div>
  );
}

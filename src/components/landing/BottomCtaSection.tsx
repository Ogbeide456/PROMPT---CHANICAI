"use client";

import { WaitlistForm } from "@/components/waitlist/WaitlistForm";
import { useScrollReveal } from "@/hooks/useGsapAnimations";

export function BottomCtaSection() {
  const ref = useScrollReveal({ y: 20 });

  return (
    <section className="relative overflow-hidden bg-bg-primary py-16 sm:py-24">
      <div className="bg-hero-gradient pointer-events-none absolute inset-0 opacity-60" />
      <div ref={ref} className="relative mx-auto max-w-2xl px-4 text-center sm:px-6">
        <div className="space-y-3">
          <p data-reveal className="text-xs font-semibold tracking-wider text-accent-light uppercase">
            Reserve Early Access
          </p>
          <h2 data-reveal className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Be First When PromptChanic Launches
          </h2>
          <p data-reveal className="text-sm text-text-secondary sm:text-base">
            Join the waitlist and get your confirmation email straight to your inbox.
          </p>
        </div>

        <div data-reveal className="mt-8 text-left">
          <WaitlistForm source="bottom_cta" id="bottom-waitlist" />
        </div>
      </div>
    </section>
  );
}

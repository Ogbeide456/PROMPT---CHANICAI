"use client";

import { useScrollReveal } from "@/hooks/useGsapAnimations";

const STEPS = [
  {
    number: "01",
    title: "Join the Waitlist",
    description: "Enter your email and confirm consent to get an instant welcome message.",
  },
  {
    number: "02",
    title: "Verify Your Inbox",
    description: "Click the confirmation link in your email to lock in your spot.",
  },
  {
    number: "03",
    title: "Unlock All Four Pillars",
    description: "Confirmed members receive first access when PromptChanic goes live.",
  },
];

export function HowItWorksSection() {
  const ref = useScrollReveal({ y: 24, stagger: 0.12 });

  return (
    <section id="how-it-works" className="border-b border-border bg-bg-secondary py-16 sm:py-24">
      <div ref={ref} className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6">
        <div data-reveal className="space-y-2 text-center">
          <p className="text-xs font-semibold tracking-wider text-accent-light uppercase">
            Simple Flow
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            How Early Access Works
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.number}
              data-reveal
              className="glow-border bg-card-gradient rounded-2xl p-6 transition-colors hover:border-border-accent"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent font-mono text-sm font-bold text-accent-foreground">
                {step.number}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-text-primary">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import { ChevronDown } from "lucide-react";
import { useScrollReveal } from "@/hooks/useGsapAnimations";

const FAQ_ITEMS = [
  {
    question: "What is PromptChanic?",
    answer:
      "One platform combining a Prompt Enhancer, 20,000+ target Prompt Library, scored Prompt Skills Arena, and verified AI Tool Shortcuts Hub.",
  },
  {
    question: "What happens after I join the waitlist?",
    answer:
      "You immediately receive a confirmation email in your inbox (including Gmail) with a one-click link to verify your spot for launch.",
  },
  {
    question: "Which prompting frameworks are included?",
    answer:
      "CRISP, RTCFC, CO-STAR, RISEN, and RTF — plus Auto mode, which chooses the best framework for your prompt.",
  },
  {
    question: "How does the Prompt Skills Arena score prompts?",
    answer:
      "An AI judge scores your prompt out of 10 across Subject, Composition, Style, Lighting, and Clarity — with written feedback and an improved prompt.",
  },
  {
    question: "How are AI Shortcuts Hub entries verified?",
    answer:
      "Every published entry cites an official source link and tracks a last-verified date. No jailbreaks or Terms-of-Service bypasses.",
  },
  {
    question: "Can I unsubscribe anytime?",
    answer:
      "Yes. Every email has a one-click unsubscribe link, and you can also remove yourself anytime via the Unsubscribe page.",
  },
];

export function FaqSection() {
  const ref = useScrollReveal({ y: 20, stagger: 0.06 });

  return (
    <section id="faq" className="border-b border-border bg-bg-primary py-16 sm:py-24">
      <div ref={ref} className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6">
        <div data-reveal className="space-y-2 text-center">
          <p className="text-xs font-semibold tracking-wider text-accent-light uppercase">
            Questions &amp; Answers
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              data-reveal
              className="group bg-card-gradient rounded-xl border border-border px-5 py-4 transition-colors open:border-border-accent"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">
                <span>{item.question}</span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-accent-light transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 border-t border-border pt-3 text-sm leading-relaxed text-text-secondary">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

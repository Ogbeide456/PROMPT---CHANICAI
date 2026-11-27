"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Pause, Play, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { WaitlistForm } from "@/components/waitlist/WaitlistForm";
import { useFloatAnimation, useScrollReveal } from "@/hooks/useGsapAnimations";

const FRAMEWORK_EXAMPLES = [
  {
    name: "Auto",
    detectedFramework: "CO-STAR",
    input: "Write a launch email for our new product",
    fields: [
      ["Context", "Pre-launch AI productivity waitlist"],
      ["Objective", "Drive confirmed early signups"],
      ["Style", "Direct, benefit-led marketing copy"],
      ["Tone", "Clear, concise, busy builders"],
      ["Audience", "Productivity-minded early adopters"],
      ["Response", "Subject + 120-word body + CTA"],
    ],
  },
  {
    name: "CRISP",
    input: "Help me plan a study schedule for my exams",
    fields: [
      ["Context", "Three exams over the next two weeks"],
      ["Role", "Experienced academic coach"],
      ["Instruction", "Build a realistic daily study plan"],
      ["Specification", "45-minute sessions with short breaks"],
      ["Parameters", "Keep evenings free after 8 p.m."],
    ],
  },
  {
    name: "RTCFC",
    input: "Draft an outage update for our status page",
    fields: [
      ["Role", "Calm, transparent incident communicator"],
      ["Task", "Write a customer-facing service update"],
      ["Context", "Some users cannot access saved reports"],
      ["Format", "Headline, impact, action, next update"],
      ["Constraints", "No speculation; under 100 words"],
    ],
  },
  {
    name: "CO-STAR",
    input: "Write a launch email for our new product",
    fields: [
      ["Context", "Pre-launch AI productivity waitlist"],
      ["Objective", "Drive confirmed early signups"],
      ["Style", "Direct, benefit-led marketing copy"],
      ["Tone", "Clear, concise, busy builders"],
      ["Audience", "Productivity-minded early adopters"],
      ["Response", "Subject + 120-word body + CTA"],
    ],
  },
  {
    name: "RISEN",
    input: "Create a rollout plan for our new analytics dashboard",
    fields: [
      ["Role", "Senior SaaS product launch lead"],
      ["Instructions", "Plan a phased dashboard rollout"],
      ["Steps", "Pilot, review feedback, then expand access"],
      ["End Goal", "Reliable adoption across all teams"],
      ["Narrowing", "Include owners, timing, and success metrics"],
    ],
  },
  {
    name: "RTF",
    input: "Explain how APIs work to a beginner",
    fields: [
      ["Role", "Patient technical educator"],
      ["Task", "Explain APIs using an everyday analogy"],
      ["Format", "Three short paragraphs and one example"],
    ],
  },
] as const;

export function HeroSection() {
  const containerRef = useScrollReveal({ y: 24, stagger: 0.12 });
  const floatRef = useFloatAnimation(-10);
  const [activeFrameworkIndex, setActiveFrameworkIndex] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const activeExample = FRAMEWORK_EXAMPLES[activeFrameworkIndex];

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;

    const intervalId = window.setInterval(() => {
      setActiveFrameworkIndex((index) => (index + 1) % FRAMEWORK_EXAMPLES.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [isPaused, prefersReducedMotion]);

  return (
    <section className="relative overflow-hidden border-b border-border bg-bg-primary">
      {/* Black-dominant backdrop with deep dark-blue ambient lighting */}
      <div className="bg-hero-gradient pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-24 right-[-6%] h-[520px] w-[520px] rounded-full bg-surface-elevated blur-[130px]" />

      <div
        ref={containerRef}
        className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:gap-14"
      >
        <div className="space-y-6 lg:col-span-6">
          <div
            data-reveal
            className="inline-flex items-center gap-2 rounded-full border border-border-accent bg-accent-glow px-3.5 py-1.5 text-xs font-semibold tracking-wider text-accent-light uppercase"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Early Access Waitlist</span>
          </div>

          <h1
            data-reveal
            className="text-3xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]"
          >
            Write Clearer Prompts.{" "}
            <span className="text-accent-light">Master Every AI Tool.</span>
          </h1>

          <p
            data-reveal
            className="max-w-lg text-base leading-relaxed text-text-secondary sm:text-lg"
          >
            Enhance prompts with proven frameworks, search 20,000+ curated examples, practice with
            scored feedback, and unlock verified AI shortcuts — in one place.
          </p>

          <div data-reveal>
            <WaitlistForm source="hero" id="hero-waitlist" />
          </div>

          <div data-reveal className="flex flex-wrap items-center gap-4 text-sm text-text-secondary">
            <span>Early invite sent to your inbox at launch</span>
            <span aria-hidden="true" className="text-border">
              •
            </span>
            <Link
              href="/#tour"
              className="inline-flex items-center gap-1.5 font-medium text-accent-light transition-opacity hover:opacity-85"
            >
              <span>Watch feature tour</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Hero showcase panel styled after sleek black + blue spotlight screenshot */}
        <div data-reveal className="lg:col-span-6">
          <div ref={floatRef}>
            <motion.div
              whileHover={{ scale: 1.015 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              className="glow-blue bg-tech-grid relative overflow-hidden rounded-2xl border border-border-accent bg-bg-secondary p-6 sm:p-7"
            >
              {/* Dark-blue top-right spotlight glow inside card */}
              <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-accent/25 blur-3xl" />

              <div className="relative mb-5 flex items-center justify-between border-b border-border pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-status-success" aria-hidden="true" />
                  <span className="font-mono text-xs font-semibold tracking-wider text-text-primary uppercase">
                    Prompt Enhancer
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-border bg-bg-primary/80 px-2.5 py-0.5 font-mono text-[11px] font-medium text-text-secondary">
                    {activeExample.name === "Auto"
                      ? `AUTO • ${activeExample.detectedFramework}`
                      : activeExample.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsPaused((paused) => !paused)}
                    aria-label={isPaused ? "Resume framework rotation" : "Pause framework rotation"}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border bg-bg-primary/80 text-text-secondary transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    {isPaused ? (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <div className="relative space-y-4" role="group" aria-label="Framework examples">
                <div className="rounded-xl border border-border bg-bg-primary/90 p-4">
                  <p className="mb-1 text-xs font-medium text-text-secondary">Plain Input</p>
                  <p className="font-mono text-sm text-text-primary">&quot;{activeExample.input}&quot;</p>
                </div>

                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Choose a framework"
                >
                  {FRAMEWORK_EXAMPLES.map((example, index) => (
                    <button
                      type="button"
                      key={example.name}
                      onClick={() => setActiveFrameworkIndex(index)}
                      aria-pressed={example.name === activeExample.name}
                      className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        example.name === activeExample.name
                          ? "bg-accent text-accent-foreground"
                          : "border border-border bg-bg-primary/80 text-text-secondary hover:border-border-accent hover:text-text-primary"
                      }`}
                    >
                      {example.name}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeExample.name}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                    className="min-h-48 rounded-xl border border-border-accent bg-bg-primary/95 p-4"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-accent-light">
                        STRUCTURED OUTPUT · {activeExample.name === "Auto"
                          ? activeExample.detectedFramework
                          : activeExample.name}
                      </span>
                      <span className="font-mono text-[11px] text-text-secondary">Ready</span>
                    </div>
                    <ul className="space-y-1.5 font-mono text-xs leading-relaxed text-text-primary">
                      {activeExample.fields.map(([label, value]) => (
                        <li key={label}>
                          <span className="text-accent-light">{label}:</span> {value}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

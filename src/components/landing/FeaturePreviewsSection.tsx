"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import Image from "next/image";
import { useImageShowcaseAnimation, useScrollReveal } from "@/hooks/useGsapAnimations";

const FEATURE_PREVIEWS = [
  {
    id: "preview-enhancer",
    eyebrow: "01 • Prompt Enhancer",
    title: "Transform Plain Prompts Into Structured Frameworks",
    image: "/images/features/prompt-enhancer.svg",
    alt: "Prompt Enhancer workspace showing framework selection and structured prompt output",
    points: [
      "Auto picks the best framework — or pick CRISP, RTCFC, CO-STAR, RISEN, or RTF",
      "Explains what changed and why in plain English",
      "One-click copy, regenerate, and save",
    ],
  },
  {
    id: "preview-library",
    eyebrow: "02 • Prompt Library",
    title: "20,000+ Searchable, Ready-to-Use Prompts",
    image: "/images/features/prompt-library.svg",
    alt: "Prompt Library catalog with category, model, framework, and difficulty filters",
    points: [
      "Filter by use case, AI model, framework, and difficulty",
      "Deduplicated entries with open-license attribution",
      "Zero AI cost to search, copy, and bookmark",
    ],
  },
  {
    id: "preview-arena",
    eyebrow: "03 • Prompt Skills Arena",
    title: "Practice Prompting With Calibrated 10-Point Scoring",
    image: "/images/features/prompt-skills-arena.svg",
    alt: "Prompt Skills Arena showing a target visual output and 5-part rubric score breakdown",
    points: [
      "Write prompts to match real target visual outputs",
      "Scored out of 10 across 5 clear rubric criteria",
      "Get tailored feedback plus an improved reference prompt",
    ],
  },
  {
    id: "preview-shortcuts",
    eyebrow: "04 • AI Tool Shortcuts Hub",
    title: "Verified Shortcuts & Workflows Per AI App",
    image: "/images/features/ai-shortcuts-hub.svg",
    alt: "AI Tool Shortcuts Hub directory filtered by app, platform, and plan",
    points: [
      "Built-in modes, parameters, and reusable recipes per tool",
      "Filter by goal, platform (Web / Desktop / Mobile), and plan",
      "Backed by official source links and last-verified dates",
    ],
  },
];

const PROPOSED_WAVE_1_APPS = [
  "ChatGPT",
  "Claude",
  "Gemini",
  "Perplexity",
  "Midjourney",
  "Ideogram",
  "Cursor",
  "GitHub Copilot",
];

function FeatureShowcaseRow({ preview }: { preview: (typeof FEATURE_PREVIEWS)[number] }) {
  const textRef = useScrollReveal({ x: -24, y: 0, duration: 0.7, stagger: 0.1 });
  const imageRef = useImageShowcaseAnimation();

  return (
    <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
      {/* Text ALWAYS on the left */}
      <div ref={textRef} className="space-y-4 lg:col-span-5">
        <span
          data-reveal
          className="inline-block rounded-full border border-border-accent bg-accent-glow px-3 py-1 font-mono text-xs font-semibold text-accent-light"
        >
          {preview.eyebrow}
        </span>

        <h3 data-reveal className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          {preview.title}
        </h3>

        <ul data-reveal className="space-y-2.5 pt-1">
          {preview.points.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2.5 text-sm leading-relaxed text-text-secondary sm:text-base"
            >
              <Check className="mt-1 h-4 w-4 shrink-0 text-accent-light" aria-hidden="true" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* BIGGER animated image ALWAYS on the right */}
      <div ref={imageRef} className="lg:col-span-7">
        <motion.div
          data-float-media
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="glow-blue relative overflow-hidden rounded-2xl border border-border-accent bg-bg-primary p-2 sm:p-3"
        >
          <div className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-accent/20 blur-3xl" />
          <Image
            src={preview.image}
            alt={preview.alt}
            width={1000}
            height={600}
            className="relative h-auto w-full rounded-xl object-cover"
          />
        </motion.div>
      </div>
    </div>
  );
}

export function FeaturePreviewsSection() {
  const headerRef = useScrollReveal({ y: 20 });

  return (
    <section id="previews" className="border-b border-border bg-bg-secondary py-16 sm:py-24">
      <div className="mx-auto max-w-7xl space-y-20 px-4 sm:px-6">
        <div ref={headerRef} className="space-y-3 text-center">
          <p data-reveal className="text-xs font-semibold tracking-wider text-accent-light uppercase">
            Product Previews
          </p>
          <h2 data-reveal className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
            Inside the PromptChanic Workspace
          </h2>
          <p data-reveal className="mx-auto max-w-xl text-sm text-text-secondary sm:text-base">
            A closer look at all four tools included at launch.
          </p>
        </div>

        <div className="space-y-20 sm:space-y-24">
          {FEATURE_PREVIEWS.map((preview) => (
            <FeatureShowcaseRow key={preview.id} preview={preview} />
          ))}
        </div>

        {/* Plain-text proposed AI apps notice */}
        <div className="glow-border bg-card-gradient rounded-2xl p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-text-primary">
                Planned AI Tool Coverage
              </h3>
              <p className="text-xs text-text-secondary">
                Plain-text reference only. PromptChanic is not affiliated with or endorsed by any
                listed company.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {PROPOSED_WAVE_1_APPS.map((app) => (
                <span
                  key={app}
                  className="rounded-md border border-border bg-bg-primary px-3 py-1 text-xs font-medium text-text-primary"
                >
                  {app}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

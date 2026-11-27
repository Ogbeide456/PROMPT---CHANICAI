"use client";

import { motion } from "framer-motion";
import { BookOpen, Compass, Layers, Target, Wand2 } from "lucide-react";
import { useState } from "react";
import { useScrollReveal } from "@/hooks/useGsapAnimations";

const PILLARS = [
  {
    title: "Prompt Enhancer",
    icon: Wand2,
    summary: "Turn rough ideas into structured prompts with clear explanations of what improved.",
    highlights: ["Auto framework picker", "Copy, save, or regenerate"],
  },
  {
    title: "Prompt Library",
    icon: BookOpen,
    summary: "Search 20,000+ curated prompts filtered by model, framework, category, and skill.",
    highlights: ["Fast multi-facet filters", "Open-license attribution"],
  },
  {
    title: "Prompt Skills Arena",
    icon: Target,
    summary: "Recreate real target outputs and get scored out of 10 with a 5-part AI rubric.",
    highlights: ["Objective score breakdown", "Improved prompt feedback"],
  },
  {
    title: "AI Tool Shortcuts Hub",
    icon: Compass,
    summary: "Verified modes, commands, and workflows organized per AI app with source links.",
    highlights: ["Filter by app & platform", "Last-verified timestamps"],
  },
];

const FRAMEWORKS = [
  {
    id: "auto",
    name: "Auto",
    fullName: "Automatic Framework Router",
    components: ["Intent Detection", "Complexity Check", "Best-Fit Selector"],
    whenToUse: "Analyzes your goal and automatically chooses the best framework.",
  },
  {
    id: "crisp",
    name: "CRISP",
    fullName: "Context, Role, Instruction, Specification, Parameters",
    components: ["Context", "Role", "Instruction", "Specification", "Parameters"],
    whenToUse: "Best for technical briefs, coding tasks, and structured deliverables.",
  },
  {
    id: "rtcfc",
    name: "RTCFC",
    fullName: "Role, Task, Context, Format, Constraints",
    components: ["Role", "Task", "Context", "Format", "Constraints"],
    whenToUse: "Ideal when strict rules, word limits, and formatting guardrails matter.",
  },
  {
    id: "co-star",
    name: "CO-STAR",
    fullName: "Context, Objective, Style, Tone, Audience, Response",
    components: ["Context", "Objective", "Style", "Tone", "Audience", "Response"],
    whenToUse: "Built for emails, marketing copy, and audience-sensitive writing.",
  },
  {
    id: "risen",
    name: "RISEN",
    fullName: "Role, Instructions, Steps, End Goal, Narrowing",
    components: ["Role", "Instructions", "Steps", "End Goal", "Narrowing"],
    whenToUse: "Great for multi-step workflows, SOPs, and sequential reasoning.",
  },
  {
    id: "rtf",
    name: "RTF",
    fullName: "Role, Task, Format",
    components: ["Role", "Task", "Format"],
    whenToUse: "Fast, lightweight structure for everyday prompts.",
  },
];

export function PillarsSection() {
  const [selectedFramework, setSelectedFramework] = useState(FRAMEWORKS[0]);
  const pillarsRef = useScrollReveal({ y: 26, stagger: 0.1 });
  const frameworkRef = useScrollReveal({ y: 24 });

  return (
    <section id="pillars" className="border-b border-border bg-bg-primary py-16 sm:py-24">
      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6">
        <div ref={pillarsRef} className="space-y-10">
          <div data-reveal className="space-y-3 text-center">
            <p className="text-xs font-semibold tracking-wider text-accent-light uppercase">
              Core Platform
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Four Pillars Under One Roof
            </h2>
            <p className="mx-auto max-w-xl text-sm text-text-secondary sm:text-base">
              Move from trial-and-error prompting to repeatable precision.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <motion.article
                  key={pillar.title}
                  data-reveal
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className="glow-border bg-card-gradient flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-border-accent"
                >
                  <div className="space-y-3.5">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border-accent bg-accent-glow text-accent-light">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-semibold text-text-primary">{pillar.title}</h3>
                    <p className="text-sm leading-relaxed text-text-secondary">{pillar.summary}</p>
                  </div>

                  <ul className="mt-5 space-y-1.5 border-t border-border pt-4 text-xs text-text-primary">
                    {pillar.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent-light" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </motion.article>
              );
            })}
          </div>
        </div>

        {/* Prompting Frameworks Explorer */}
        <div
          id="frameworks"
          ref={frameworkRef}
          className="glow-border bg-card-gradient rounded-2xl p-6 sm:p-8"
        >
          <div data-reveal className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-sm space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-accent-light uppercase">
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Framework Mode</span>
              </div>
              <h3 className="text-2xl font-bold text-text-primary">
                Pick a Framework — or Use Auto
              </h3>
              <p className="text-sm leading-relaxed text-text-secondary">
                Select any option to inspect its building blocks.
              </p>
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Prompting frameworks">
                {FRAMEWORKS.map((framework) => {
                  const active = framework.id === selectedFramework.id;
                  return (
                    <button
                      key={framework.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedFramework(framework)}
                      className={`min-h-[42px] rounded-lg px-4 py-2 font-mono text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${active
                        ? "bg-accent text-accent-foreground"
                        : "border border-border bg-bg-primary text-text-primary hover:border-border-accent hover:text-accent-light"
                        }`}
                    >
                      {framework.name}
                    </button>
                  );
                })}
              </div>

              <div
                role="tabpanel"
                aria-live="polite"
                className="rounded-xl border border-border-accent bg-bg-primary p-5"
              >
                <h4 className="text-base font-semibold text-text-primary sm:text-lg">
                  {selectedFramework.name} — {selectedFramework.fullName}
                </h4>
                <p className="mt-2 text-sm text-text-secondary">{selectedFramework.whenToUse}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedFramework.components.map((component) => (
                    <span
                      key={component}
                      className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs text-text-primary"
                    >
                      {component}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

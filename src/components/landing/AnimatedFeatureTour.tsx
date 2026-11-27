"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface TourSlide {
  id: string;
  badge: string;
  title: string;
  narration: string;
  bullets: string[];
  previewStepLabel: string;
  previewLines: Array<{ label: string; value: string }>;
}

const TOUR_SLIDES: TourSlide[] = [
  {
    id: "enhancer",
    badge: "01 • Prompt Enhancer",
    title: "Enhance Plain Prompts in Seconds",
    narration:
      "Paste any plain prompt. PromptChanic picks the best framework — CRISP, CO-STAR, RISEN, RTCFC, or RTF — and explains what changed.",
    bullets: [
      "Auto framework detection or manual selection",
      "Copy, regenerate, or save to your account",
      "Clear breakdown of every structural improvement",
    ],
    previewStepLabel: "CO-STAR REWRITE",
    previewLines: [
      { label: "Input", value: "Help me write product onboarding copy" },
      { label: "Auto Pick", value: "CO-STAR (Audience & Tone Focus)" },
      { label: "Output", value: "Context + Objective + Style + Tone + CTA" },
    ],
  },
  {
    id: "library",
    badge: "02 • Prompt Library",
    title: "20,000+ Searchable Prompts",
    narration:
      "Search curated, deduplicated prompts by category, target AI model, framework, and difficulty with clear license attribution.",
    bullets: [
      "Filter by category, AI model, framework & level",
      "Transparent open-license attribution",
      "Instant copy and favorites with zero AI cost",
    ],
    previewStepLabel: "CATALOG SEARCH",
    previewLines: [
      { label: "Query", value: "technical architecture review" },
      { label: "Filters", value: "Framework: CRISP • Intermediate" },
      { label: "Action", value: "Copy | Save to Favorites" },
    ],
  },
  {
    id: "arena",
    badge: "03 • Skills Arena",
    title: "Practice & Get Scored Out of 10",
    narration:
      "Study a target output image, write the prompt to recreate it, and get a calibrated 10-point score with an improved reference prompt.",
    bullets: [
      "Beginner, Intermediate, and Advanced challenges",
      "5-part rubric: Subject, Layout, Style, Lighting, Clarity",
      "Track scores and attempt history over time",
    ],
    previewStepLabel: "RUBRIC EVALUATION",
    previewLines: [
      { label: "Target", value: "Cat beside a dog on a porch (Beginner)" },
      { label: "Subject", value: "2.3 / 2.5 — Both subjects accurate" },
      { label: "Total Score", value: "8.5 / 10 + Lighting tip" },
    ],
  },
  {
    id: "shortcuts",
    badge: "04 • Shortcuts Hub",
    title: "Verified AI Tool Shortcuts",
    narration:
      "Access verified modes, parameters, and workflows per AI app — every entry backed by an official source link and verification date.",
    bullets: [
      "Organized by text, image, and coding AI tools",
      "Filter by type, goal, platform, and plan",
      "Human-verified with official docs links",
    ],
    previewStepLabel: "VERIFIED DIRECTORY",
    previewLines: [
      { label: "Category", value: "Text, Image & Code Assistants" },
      { label: "Filters", value: "Web & Desktop • Free / Paid" },
      { label: "Trust", value: "Official Source + Verified Date" },
    ],
  },
];

export function AnimatedFeatureTour() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const activeSlide = TOUR_SLIDES[activeIndex];
  const lastSpokenSlideRef = useRef<string | null>(null);

  useEffect(() => {
    setSpeechSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const speakSlide = useCallback((slide: TourSlide) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${slide.title}. ${slide.narration}`);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
    lastSpokenSlideRef.current = slide.id;
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TOUR_SLIDES.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (voiceEnabled && speechSupported) {
      if (lastSpokenSlideRef.current !== activeSlide.id) {
        speakSlide(activeSlide);
      }
    } else {
      stopSpeech();
      lastSpokenSlideRef.current = null;
    }
  }, [voiceEnabled, speechSupported, activeSlide, speakSlide, stopSpeech]);

  useEffect(() => stopSpeech, [stopSpeech]);

  function handleSelectSlide(index: number) {
    setActiveIndex(index);
    lastSpokenSlideRef.current = null;
  }

  return (
    <section id="tour" className="border-b border-border bg-bg-primary py-16 sm:py-24">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-accent-light uppercase">
              Interactive Walkthrough
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Animated Feature Tour
            </h2>
            <p className="max-w-xl text-sm text-text-secondary">
              Preview each workflow below — turn on Voice for spoken narration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:border-border-accent hover:text-accent-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 text-accent-light" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-accent-light" aria-hidden="true" />
                  <span>Play</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!speechSupported}
              onClick={() => setVoiceEnabled((prev) => !prev)}
              title={
                speechSupported
                  ? "Toggle browser speech narration"
                  : "Speech narration unavailable in this browser"
              }
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50 ${voiceEnabled
                  ? "bg-accent text-accent-foreground"
                  : "border border-border-accent bg-bg-primary text-accent-light hover:bg-surface"
                }`}
            >
              {voiceEnabled ? (
                <>
                  <Volume2 className="h-4 w-4" aria-hidden="true" />
                  <span>Voice On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                  <span>Listen with Voice</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {TOUR_SLIDES.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleSelectSlide(idx)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm ${active
                    ? "border-border-accent bg-surface-elevated text-text-primary"
                    : "border-border bg-surface text-text-secondary hover:border-border-accent hover:text-text-primary"
                  }`}
              >
                <span className="block font-mono text-[11px] text-accent-light">0{idx + 1}</span>
                <span className="line-clamp-1">{slide.title}</span>
              </button>
            );
          })}
        </div>

        <div className="glow-border bg-card-gradient overflow-hidden rounded-2xl">
          <div className="h-1 w-full bg-bg-primary">
            <div
              key={`${activeSlide.id}-${isPlaying ? "play" : "pause"}`}
              className={`h-full bg-accent-light ${isPlaying ? "animate-tour-progress" : "w-full"}`}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center"
            >
              <div className="space-y-4 lg:col-span-6">
                <span className="inline-block rounded-full border border-border-accent bg-accent-glow px-3 py-1 text-xs font-semibold text-accent-light">
                  {activeSlide.badge}
                </span>
                <h3 className="text-2xl font-bold text-text-primary">{activeSlide.title}</h3>
                <p className="text-sm leading-relaxed text-text-secondary sm:text-base">
                  {activeSlide.narration}
                </p>

                <ul className="space-y-2 text-sm text-text-primary">
                  {activeSlide.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-light"
                        aria-hidden="true"
                      />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    aria-label="Previous feature slide"
                    onClick={() =>
                      handleSelectSlide((activeIndex - 1 + TOUR_SLIDES.length) % TOUR_SLIDES.length)
                    }
                    className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-border bg-bg-primary text-text-primary transition-colors hover:border-border-accent hover:text-accent-light"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next feature slide"
                    onClick={() => handleSelectSlide((activeIndex + 1) % TOUR_SLIDES.length)}
                    className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-border bg-bg-primary text-text-primary transition-colors hover:border-border-accent hover:text-accent-light"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs text-text-secondary">
                    {activeIndex + 1} / {TOUR_SLIDES.length}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="bg-tech-grid rounded-xl border border-border bg-bg-primary/95 p-5">
                  <div className="mb-4 border-b border-border pb-3">
                    <span className="font-mono text-xs font-semibold text-accent-light">
                      {activeSlide.previewStepLabel}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {activeSlide.previewLines.map((line, i) => (
                      <motion.div
                        key={line.label}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: i * 0.08 }}
                        className="rounded-lg border border-border bg-surface p-3"
                      >
                        <span className="block font-mono text-[11px] font-semibold text-accent-light uppercase">
                          {line.label}
                        </span>
                        <span className="mt-0.5 block text-sm text-text-primary">{line.value}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

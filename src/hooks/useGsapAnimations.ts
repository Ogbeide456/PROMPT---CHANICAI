"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

interface UseScrollRevealOptions {
  y?: number;
  x?: number;
  duration?: number;
  delay?: number;
  stagger?: number;
}

/**
 * Reveal `[data-reveal]` descendants inside the scoped container using GSAP.
 * Elements already visible in the viewport animate immediately; off-screen elements
 * reveal cleanly when scrolled into view.
 */
export function useScrollReveal<T extends HTMLElement = HTMLDivElement>({
  y = 28,
  x = 0,
  duration = 0.7,
  delay = 0,
  stagger = 0.1,
}: UseScrollRevealOptions = {}) {
  const containerRef = useRef<T>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]", container);
      if (targets.length === 0) return;

      const rect = container.getBoundingClientRect();
      const alreadyInView = rect.top <= window.innerHeight * 0.92;

      if (alreadyInView) {
        gsap.fromTo(
          targets,
          { opacity: 0, y, x },
          {
            opacity: 1,
            y: 0,
            x: 0,
            duration,
            delay,
            stagger,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
        return;
      }

      gsap.fromTo(
        targets,
        { opacity: 0, y, x },
        {
          opacity: 1,
          y: 0,
          x: 0,
          duration,
          delay,
          stagger,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: container,
            start: "top 88%",
            once: true,
          },
        },
      );
    },
    { scope: containerRef, dependencies: [y, x, duration, delay, stagger] },
  );

  return containerRef;
}

/**
 * Subtle continuous GSAP float + glow breathing for hero / showcase media.
 */
export function useFloatAnimation<T extends HTMLElement = HTMLDivElement>(offsetY = -10) {
  const ref = useRef<T>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.to(el, {
        y: offsetY,
        duration: 3.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: ref, dependencies: [offsetY] },
  );

  return ref;
}

/**
 * Scale + parallax entrance reveal for large product showcase images.
 */
export function useImageShowcaseAnimation<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const innerMedia = el.querySelector<HTMLElement>("[data-float-media]");

      gsap.fromTo(
        el,
        { opacity: 0, y: 24, scale: 0.95 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.85,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        },
      );

      if (innerMedia) {
        gsap.to(innerMedia, {
          y: -8,
          duration: 3.6,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    },
    { scope: ref },
  );

  return ref;
}

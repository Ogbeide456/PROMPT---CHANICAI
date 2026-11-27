"use client";

import posthog from "posthog-js";

let initialized = false;

export function initAnalytics(): void {
  if (initialized || typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) return;

  posthog.init(key, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
    persistence: "memory",
    autocapture: false,
    capture_pageview: true,
    disable_session_recording: true,
  });
  initialized = true;
}

export function trackEvent(
  eventName: string,
  properties?: Record<string, string | number | boolean>,
): void {
  if (typeof window === "undefined" || !initialized) return;
  posthog.capture(eventName, properties);
}

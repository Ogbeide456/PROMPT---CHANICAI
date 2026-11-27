# Release Notes — PromptChanic

All notable changes to **PromptChanic** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/) and this project adheres to **Semantic Versioning (SemVer)**:
- **MAJOR (`X.0.0`)**: Breaking architectural shifts or major milestone releases (e.g., `1.0.0` Full Product Launch).
- **MINOR (`0.X.0`)**: Backward-compatible new features or Phase 1/Phase 2 incremental capabilities (e.g., `0.1.0` Phase 1 Waitlist MVP).
- **PATCH (`0.0.X`)**: Backward-compatible bug fixes, security patches, copy updates, or dependency fixes.

> **Date Policy:** Release dates are marked `[TBD]` until each release is tagged and shipped.

---

## [Unreleased]

### Changed
- Documentation now distinguishes implemented Phase 1 waitlist and validation features from the planned Phase 2 product pillars, and records the Supabase migration and SMTP requirements for live testing.
- The waitlist email HTML is rendered from a server-safe template rather than importing `react-dom/server` into the Next.js App Router route graph.
- Gmail's default local sender identity uses the authenticated SMTP account with a PromptChanic display name; use a different From address only when the SMTP provider authorizes it.

### Notes
- Apply the Supabase migration and complete an end-to-end SMTP signup test before claiming live waitlist delivery is operational.

---

## [1.0.0] - [TBD] *(Planned — Phase 2 Full App Launch)*

### Planned — Added
- **Accounts (`FR-201`–`FR-203`):** User registration and sign-in via Email/Password and Google OAuth (Supabase Auth), private saved prompts, history, progress ownership, and self-service NDPA/GDPR data export and account deletion.
- **Prompt Enhancer & Prompt Framework Mode (`FR-301`–`FR-308`):** Plain-prompt enhancement returning structured prompt + `"What changed & why"` explanation, Copy/Regenerate/Save actions, multi-model selection with cost guardrails/caching/quotas, and explicit framework selection (`Auto`, `CRISP`, `RTCFC`, `CO-STAR`, `RISEN`, `RTF`).
- **Prompt Library (`FR-401`–`FR-406`):** Searchable, filterable prompt catalog targeting 20,000+ entries filtered by category, target AI model, framework, and difficulty, backed by licensing, attribution, and deduplication checks.
- **Prompt Skills Arena (`FR-501`–`FR-508`):** Target output challenges across difficulty tiers, server-side 10-point weighted rubric AI scoring (`Subject`, `Composition`, `Style`, `Lighting/Detail`, `Constraints/Clarity`), written feedback, improved prompt example, attempt history, and anti-gaming protections.
- **AI Tool Shortcuts Hub (`FR-601`–`FR-608`):** Curated, source-verified, zero-AI-cost directory organized by AI app covering keyboard shortcuts, slash commands, syntax parameters, built-in modes, official prompt deep links, instruction snippets, and workflow recipes; includes search, multi-facet filters (type, goal, platform, free/paid plan), copy, favorites, 90-day staleness tracking, user outdated-entry reporting, and deprecation handling.
- **Waitlist Launch Notification (`FR-204`):** Idempotent batch email job notifying confirmed Phase 1 waitlist subscribers upon launch with `List-Unsubscribe` support.

---

## [0.1.0] - [TBD] *(Implemented — Phase 1 MVP Waitlist & Validation Website)*

### Added
- **Landing Page (`FR-101`, `FR-111`):** Responsive Next.js App Router landing page with a top-left PromptChanic logo, Hero section and animated Enhancer preview, Four Pillars cards, interactive Prompting Framework Explorer (`Auto`, `CRISP`, `RTCFC`, `CO-STAR`, `RISEN`, `RTF`), How It Works guide, Interactive Animated Feature Tour with optional browser speech narration, feature previews that do not expose the planned tools as live functionality, FAQ accordion, secondary waitlist CTA, and Footer. Both dark and light themes are implemented.
- **Waitlist Signup, Confirmation & Unsubscribe (`FR-102`–`FR-107`, `FR-112`):** `POST /api/waitlist` and `POST /api/waitlist/unsubscribe-request` use Zod validation, explicit consent, duplicate handling, a honeypot, and rate limiting. Nodemailer sends welcome/confirmation and unsubscribe emails when SMTP is configured. Supabase Postgres is selected when both server credentials are set; local development can use `.data/waitlist.json` with console-preview email. Live Supabase use requires applying `supabase/migrations/001_phase1_waitlist.sql`.
- **Legal Pages (`FR-108`):** `/terms` and `/privacy` routes populated from `docs/USER_AGREEMENT.md` preserving `[PLACEHOLDERS]`.
- **Analytics, SEO & Security (`FR-109`, `FR-110`, `NFR-104`):** Privacy-minimal PostHog memory-mode event tracking, Open Graph share image, derived favicon/Apple touch icon, `/sitemap.xml`, `/robots.txt`, and HTTP security headers in `next.config.ts`.
- **Brand Design Tokens & Testing (`NFR-109`, `NFR-110`):** Single-source-of-truth dark/light CSS variables in `src/app/globals.css`, reusable `<Logo />` component, Vitest waitlist API/service test suite (`tests/waitlist.api.test.ts`), and manual QA checklist (`docs/QA_CHECKLIST.md`).

---

## Assumptions & Open Questions
- **A-REL-1:** `v0.1.0` marks the Phase 1 Waitlist MVP validation build; intermediate `0.2.0`–`0.9.0` internal staging milestones may be added before `1.0.0` depending on how Phase 2 pillars roll out in beta.
- **Open Question:** Will Phase 2 launch all four pillars simultaneously under `v1.0.0`, or ship closed beta releases (`v0.2.0` Enhancer + Library, `v0.3.0` Arena + Shortcuts Hub) to early waitlist cohorts first?

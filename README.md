# PromptChanic

**PromptChanic** is an AI prompting mastery platform uniting four core pillars in one place:
1. **Prompt Enhancer** (with Prompt Framework Mode: `Auto`, `CRISP`, `RTCFC`, `CO-STAR`, `RISEN`, `RTF`)
2. **Prompt Library** (searchable, filterable, licensed & curated catalog targeting 20,000+ prompts)
3. **Prompt Skills Arena** (practice against target outputs with calibrated 10-point rubric scoring)
4. **AI Tool Shortcuts Hub** (verified, zero-AI-cost directory of commands, parameters, modes, and workflows per AI app)

## Current Project Status

This repository currently implements the **Phase 1 waitlist and validation website**. Its landing page, framework previews, waitlist confirmation/unsubscribe flow, legal pages, analytics hooks, and SEO routes are in `src/`. The Prompt Enhancer, full Prompt Library, Prompt Skills Arena, account system, and Shortcuts Hub are **planned Phase 2 features**, not production features in this codebase.

The waitlist backend supports a local JSON store for development or Supabase Postgres when both Supabase server variables are configured. Live Supabase use requires applying the migration below. Nodemailer sends confirmation and unsubscribe emails through configured SMTP; without SMTP configuration, development uses a console-preview transport, not real delivery.

---

## Phased Delivery

- **Phase 1 (Implemented MVP — `v0.1.0`):** Waitlist and validation website featuring:
  - Pure-black dominant dark theme with deep dark-blue radial glows and gray supporting tones, plus a Navbar **Light / Dark Mode toggle**
  - Initial navigation links (`Pillars`, `Frameworks`, `Feature Tour`, `Previews`, `FAQ`), top-left brand logo, and conversion-focused waitlist flow
  - Concise copy and product showcase rows with text on the left and GSAP + Framer Motion animated feature previews on the right
  - Interactive Animated Feature Tour with optional browser voice narration (`window.speechSynthesis`)
  - Email waitlist signup with explicit consent, double opt-in confirmation (`/waitlist/confirm`), Nodemailer SMTP confirmation delivery, anti-bot honeypot, rate limiting, and unsubscribe flows (`/unsubscribe`, `/waitlist/unsubscribe`)
  - Legal pages (`/terms`, `/privacy`), SEO (`icon.tsx`, `apple-icon.tsx`, `opengraph-image.tsx`, `sitemap.ts`, `robots.ts`), and automated Vitest API/service tests
- **Phase 2 (Full App — Planned):** Accounts (Email + Google), Prompt Enhancer & Framework Mode, Prompt Library, Prompt Skills Arena, AI Tool Shortcuts Hub, and waitlist launch notification.
- **Phase 3 (Future Candidates — Not Committed):** Community shortcut submissions, team workspaces, browser extension, developer API, leaderboards.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling & UI | Tailwind CSS v4 (`@tailwindcss/postcss`), CSS custom properties (Light/Dark), `lucide-react`, `clsx` |
| Animations | `gsap`, `@gsap/react`, `framer-motion` |
| Validation | `zod` |
| Database | Supabase (Managed PostgreSQL with RLS) + local `.data/waitlist.json` zero-config dev fallback |
| Email | Nodemailer over SMTP (with `ConsoleDevEmailTransport` + inline dev confirmation link locally) |
| Analytics | PostHog (privacy-minimal cookieless memory mode) |
| Testing | Vitest |

---

## Local Setup & Commands

1. **Install dependencies:**
   ```bash
   npm install
   ```
   *(On Windows PowerShell, if `.ps1` script execution is restricted, run `npm.cmd install`, `npm.cmd run dev`, or run via Command Prompt `cmd`.)*
2. **Environment variables:**
   Copy `.env.example` to `.env.local` and add the values needed for your chosen services. Put real credentials only in `.env.local` or deployment secrets; never commit them:
   - Leave `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` blank locally to use the automatic `.data/waitlist.json` store.
   - If you set both Supabase variables, apply the database migration below before using the waitlist; the app does not silently fall back if the configured Supabase schema is missing.
   - Leave all SMTP settings blank to preview email links in the development console. For live email, configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `WAITLIST_FROM_EMAIL`; `SMTP_SECURE` is optional and inferred from the port if omitted. For Gmail, use an App Password and use the authenticated Gmail address as the sender unless a different address is configured as a verified “Send mail as” alias.
   - Set `WAITLIST_TOKEN_SECRET` to a random secret of at least 16 characters in production. Development has a local-only fallback.
3. **Run development server:**
   ```bash
   npm.cmd run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
4. **Verification scripts:**
   - `npm.cmd run typecheck` — Run `tsc --noEmit`
   - `npm.cmd run lint` — Run ESLint checks
   - `npm.cmd test` — Run Vitest waitlist API & service tests
   - `npm.cmd run build` — Build production bundle

---

## Database Migration (Supabase)

Apply the complete [`supabase/migrations/001_phase1_waitlist.sql`](./supabase/migrations/001_phase1_waitlist.sql) in the Supabase SQL Editor before testing with Supabase locally or deploying. It creates `waitlist_subscribers`, `waitlist_tokens`, `api_rate_limits`, and their types/indexes. Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` (or deployment secrets); when both are set, the app uses Supabase instead of the local JSON fallback. The service-role key is server-only and must never be exposed in a `NEXT_PUBLIC_*` variable or committed to Git.

The waitlist API writes rate-limit, subscriber, and token records before sending the confirmation email. If a signup fails, check the Next.js server terminal for the underlying error; the browser receives a generic message by design. A successful SMTP authentication check alone does not confirm delivery to a recipient's inbox—complete an end-to-end signup after the database migration is applied.

If a Supabase service-role key or SMTP App Password has ever been committed, shared publicly, or pasted into an untrusted service, rotate it with the provider before deploying. Do not copy secret values into issue reports or documentation.

---

## Documentation Index

- [Product Requirements Document (PRD)](./docs/PRD.md)
- [System Architecture & AI Cost Strategy](./docs/ARCHITECTURE.md)
- [User Agreement & Privacy Template](./docs/USER_AGREEMENT.md)
- [Release Notes](./docs/RELEASE_NOTES.md)
- [Design Diagrams & Wireframes](./docs/DESIGN_DIAGRAMS.md)
- [Manual QA Checklist](./docs/QA_CHECKLIST.md)
- [Agent Instructions](./agent.md)

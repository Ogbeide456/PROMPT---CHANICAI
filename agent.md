# PromptChanic Agent Guide

This file is the project-specific working guide for AI agents contributing to PromptChanic. Treat the repository as the source of truth for shipped behavior; treat product and design documents as specifications only where they are explicitly labeled planned.

## 1. Product and Current Status

PromptChanic is an AI-prompting workspace. This repository currently implements the Phase 1 landing, preview, and waitlist experience.

Implemented Phase 1 capabilities include:

- Responsive Next.js landing page, framework examples, feature previews, and dark/light themes.
- Waitlist signup with explicit consent, validation, honeypot, rate limiting, confirmation, and unsubscribe flows.
- Nodemailer email delivery when SMTP is configured; development preview mode is not real email delivery.
- Supabase waitlist persistence when both Supabase server variables are configured, or a local JSON fallback when they are not.
- Legal pages, PostHog hooks, SEO routes, and automated waitlist tests.

Phase 2 items are plans, not shipped features: accounts, live prompt enhancement, the full prompt library, skills arena, shortcuts hub, LLM inference, and launch-announcement batches. Do not describe mockups, diagrams, roadmap entries, or preview cards as live functionality.

## 2. Project Map

- `src/app/` — Next.js App Router pages, route handlers, metadata, and global styles.
- `src/components/` — reusable UI and landing-page components.
- `src/lib/waitlist/` — validation, service logic, tokens, persistence, and related waitlist behavior.
- `src/lib/email/` — email transport and templates.
- `src/lib/analytics/` — PostHog integration.
- `supabase/migrations/` — authoritative SQL migrations for the live database.
- `tests/` — automated tests.
- `docs/` — requirements, architecture, design diagrams, release notes, legal template, and QA checklist.
- `public/` — logo, icons, and static assets.

Before editing, inspect the relevant implementation and its tests. Reuse existing components, utilities, CSS variables, validation schemas, repository abstractions, and naming conventions.

## 3. Recommended Agent Capabilities

Use the capabilities that are actually available in the active environment; discover tools or skills through the supported tool/catalog interface rather than assuming they are installed. Useful capability areas include:

1. **UI/UX and product design:** responsive layout, interaction design, design-system consistency, accessible forms, motion, and visual QA.
2. **Next.js / React / TypeScript engineering:** App Router, server/client boundaries, route handlers, type-safe code, and build/debug workflows.
3. **Accessibility testing:** keyboard navigation, focus visibility, semantic HTML, screen-reader labels, reduced-motion behavior, and color contrast in both themes.
4. **Browser and screenshot testing:** inspect the running app at mobile, tablet, and desktop sizes; validate real interactions rather than relying only on source inspection.
5. **Reference analysis / reverse engineering:** when the user supplies a screenshot or public reference, document visible layout, hierarchy, interactions, and responsive behavior. Prefer official product documentation and user-provided references. Do not bypass authentication, access controls, paywalls, DRM, rate limits, or other protections; do not extract private data or copy protected assets/content.
6. **Supabase and email operations:** understand migrations, row-level security, server-only keys, SMTP configuration, and safe end-to-end testing with controlled test addresses.
7. **Testing and code review:** focused unit/API tests, type checks, linting, production builds, and review of the final diff.

No specific third-party tool, model, browser, or agent skill is guaranteed to be installed. If a desired capability is unavailable, state that limitation and use safe repository evidence or ask for an approved reference.

## 4. UI/UX Workflow

1. Clarify the user goal and identify the current screen/component and the affected viewport sizes.
2. Inspect existing design tokens in `src/app/globals.css`, shared components, and current UI before proposing a new pattern.
3. Preserve PromptChanic branding and the complete logo/wordmark in `public/brand/`; do not crop out brand text or introduce an opaque background where transparency is intended.
4. Design for both dark and light themes, keyboard use, visible focus, clear form errors/loading/success states, and `prefers-reduced-motion`.
5. Prefer real product behavior over fake counters, testimonials, results, shortcuts, or other fabricated data. Label prototype or planned Phase 2 content clearly as a preview.
6. Validate the actual browser result at common mobile, tablet, and desktop widths when browser testing is available.

## 5. Engineering Workflow

- Make small, scoped changes. Read enough surrounding code to preserve existing behavior and use established patterns.
- Keep server-only secrets and database access on the server. Never add secrets to client components, `NEXT_PUBLIC_*` variables, source files, screenshots, logs, commits, or documentation.
- Validate all external input server-side. Do not weaken consent, anti-bot controls, rate limits, token handling, database access controls, or unsubscribe behavior to make tests pass.
- Do not silently fall back to local storage when Supabase is explicitly configured but fails; surface useful server-side diagnostics without exposing credentials or raw sensitive data to visitors.
- For email work, use the existing templates and Nodemailer setup; test with controlled addresses and never send real email during tests unless explicitly approved.
- Make database changes through a migration in `supabase/migrations/`. Keep documentation and migration/schema behavior aligned.
- Avoid line-by-line comments. Add concise comments only when they clarify non-obvious intent or constraints.
- Do not install dependencies unless a manifest change requires them or a validation command proves a dependency is missing.

## 6. Environment Setup and Safety

1. Copy `.env.example` to `.env.local` for local configuration. `.env.local` is private and must remain untracked.
2. Keep `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` blank to use `.data/waitlist.json`; if both are configured, apply `supabase/migrations/001_phase1_waitlist.sql` to the intended Supabase project first.
3. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and an authorized `WAITLIST_FROM_EMAIL` only when testing real delivery. Never print `.env.local` or paste secret values into chat.
4. `WAITLIST_TOKEN_SECRET` must be a strong private value in production; never reuse an example or commit it.
5. Keep `.env.local`, `.data/`, `.next/`, `node_modules/`, build output, and coverage artifacts out of Git. Before committing, inspect staged filenames and confirm no credentials, local data, generated files, or unrelated user changes are included.
6. Rotate credentials if they have been exposed. Do not attempt to validate a secret by printing or transmitting it.

## 7. Windows Commands

Run commands from the project root using PowerShell. Use `npm.cmd` where PowerShell script execution policies block `npm`:

```powershell
npm.cmd install
npm.cmd run dev
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

Use the smallest relevant verification first, then run broader checks when the change affects shared behavior or release readiness.

## 8. Documentation and Delivery

- Keep `README.md` and relevant files in `docs/` aligned with code, migrations, tests, and current product status.
- Explicitly separate implemented Phase 1 functionality from proposed Phase 2/3 plans.
- Do not invent dates, integrations, legal guarantees, hosting guarantees, or performance claims. Flag assumptions and legal placeholders.
- When a task requests a commit or push, inspect `git status`, review the diff, stage only intended files, verify staged paths for secrets/generated data, use the repository's configured remote, and never force-push without explicit authorization.
- Report what changed, the exact checks run, their results, and any remaining external setup the project owner must complete.

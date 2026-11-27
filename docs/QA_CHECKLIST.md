# Manual QA Checklist — PromptChanic Phase 1 MVP

Use this checklist for Phase 1 QA. Items are a test plan, not a claim that every production integration has been configured. Real Supabase checks require the migration to be applied; real email checks require valid SMTP credentials and a sender address authorized by the SMTP provider.

## 1. Visual Design, Tokens & Theme Toggle
- [ ] Dark and light theme colors resolve through CSS custom properties in `src/app/globals.css`; test contrast in both themes rather than relying on stale hard-coded color values in design notes.
- [ ] Light/Dark theme toggle in the Navbar switches cleanly between dark and light themes and persists across reloads.
- [ ] Transparent `/public/brand/promptchanic-logo.png` retains the full PromptChanic logo and wordmark in the navbar, footer, legal headers (`/terms`, `/privacy`), `/waitlist/confirm`, `/unsubscribe`, and `/waitlist/unsubscribe`.

## 2. Landing Page, Layout & Animations
- [ ] Initial Navbar links (`Pillars`, `Frameworks`, `Feature Tour`, `Previews`, `FAQ`) scroll smoothly to their target sections.
- [ ] Hero displays concise headline, waitlist form, and animated Enhancer preview panel.
- [ ] Four Pillars cards and interactive Framework Explorer (`Auto`, `CRISP`, `RTCFC`, `CO-STAR`, `RISEN`, `RTF`) render cleanly.
- [ ] Interactive Animated Feature Tour cycles slides, pauses/resumes, steps forward/back, and toggles browser speech narration cleanly where supported.
- [ ] Product Previews section places concise key points on the left and larger GSAP + Framer Motion animated feature images (`/images/features/*.svg`) on the right.
- [ ] Product previews are clearly understood as previews; no Phase 2 feature is presented as an implemented, usable tool.
- [ ] Shortcuts Hub preview contains generic placeholder labels (`"Sample shortcut"`) and plain-text AI app names only—no third-party logos, no unverified commands, no implied affiliation.
- [ ] Zero invented waitlist counts, testimonials, or Phase 2 live tools/logins are present.

## 3. Waitlist, Email, Confirmation & Unsubscribe
- [ ] Submitting an empty or malformed email displays an accessible inline error (`400`) without page reload.
- [ ] Submitting without checking the consent box displays an accessible inline error (`400`) and prevents submission.
- [ ] With local fallback and SMTP unset, submitting a valid email with consent stores it in `.data/waitlist.json`, logs the development email links, and displays the confirmation notice.
- [ ] With Supabase enabled, first apply `supabase/migrations/001_phase1_waitlist.sql`, then verify `waitlist_subscribers`, `waitlist_tokens`, and `api_rate_limits` exist and a signup is persisted there.
- [ ] With SMTP configured, complete an end-to-end signup using a test mailbox and verify the confirmation email arrives (Inbox, Promotions, and Spam). SMTP `verify()` alone does not prove message delivery.
- [ ] For Gmail SMTP, `WAITLIST_FROM_EMAIL` matches the authenticated account or is a verified Gmail “Send mail as” alias.
- [ ] Clicking `/waitlist/confirm?token=...` updates status to `confirmed` and displays the confirmed state; invalid/expired tokens show a recovery message.
- [ ] Re-submitting an already confirmed email returns a friendly neutral message without creating duplicate rows.
- [ ] `/unsubscribe` and `/waitlist/unsubscribe?token=...` mark the subscriber `unsubscribed` cleanly.

## 4. Legal, SEO, Responsiveness & Accessibility
- [ ] `/terms` and `/privacy` render cleanly with `[PLACEHOLDERS]` intact until founder supplies legal entity details.
- [ ] `/sitemap.xml` and `/robots.txt` return valid responses; favicon, Apple touch icon, and Open Graph image load cleanly.
- [ ] Zero horizontal overflow on `375px` mobile, `768px` tablet, and `1280px+` desktop viewports.
- [ ] Keyboard-only Tab navigation reaches every link, form control, theme toggle, tab button, tour control, and FAQ item with visible focus rings.
- [ ] Enabling `prefers-reduced-motion: reduce` disables CSS and GSAP animations cleanly.

## 5. Local Verification
- [ ] `npm.cmd run typecheck`
- [ ] `npm.cmd run lint`
- [ ] `npm.cmd test`
- [ ] `npm.cmd run build`

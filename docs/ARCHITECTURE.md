# System Architecture — PromptChanic

> **Document Status:** Implementation-aligned architecture: Phase 1 current system plus a proposed Phase 2 target<br>
> **Applies To:** Phase 1 (implemented website and waitlist) and Phase 2 (planned full application)<br>
> **Source Alignment:** Cross-references requirement IDs from [PRD.md](./PRD.md)

> **Status boundary:** Only the Phase 1 routes and services described as implemented in the repository are live. Phase 2 tables, APIs, AI services, authentication, and dashboards in this document are design proposals, not deployed code. The current Supabase migration must be applied to the configured project before the live waitlist database flow can run.

---

## 1. Concrete Technology Stack Recommendations

| Layer | Recommended Choice | One-Line Justification |
|---|---|---|
| **Frontend** | **Next.js (App Router), React, TypeScript, Tailwind CSS** | Mandated baseline providing SSR/SSG performance, SEO metadata support, and type-safe component development. |
| **Backend** | **Next.js Route Handlers & Server Actions (TypeScript)** | Eliminates separate backend hosting overhead and shares Zod validation schemas directly with the frontend. |
| **Database** | **Supabase (Managed PostgreSQL, optional for Phase 1)** | Current waitlist repository supports Supabase or a local JSON fallback; review current service limits and terms before selecting a production plan. |
| **Authentication (Phase 2)** | **Supabase Auth (Email + Google OAuth)** | Native integration with Postgres Row-Level Security and 50,000 free monthly active users with zero extra auth server setup. |
| **Hosting** | **Not selected** | Choose a provider after confirming current Next.js compatibility, commercial terms, runtime limits, and operating costs. |
| **Email Provider** | **Nodemailer over SMTP** | Uses server-only SMTP credentials; sending limits and sender verification depend on the configured provider. |
| **Analytics** | **PostHog (optional, memory persistence)** | Current integration supports privacy-minimal event tracking; confirm consent and analytics requirements for the target jurisdictions. |
| **Rate Limiting (Phase 1 & 2)** | **Repository-backed rate-limit table (Phase 1) -> evaluated service (Phase 2)** | The Phase 1 implementation stores counters in Supabase or the local JSON repository; select any Phase 2 service based on measured traffic and current pricing. |

---

## 2. Phase 1 vs. Phase 2 Architecture

### 2.1 Phase 1 (MVP — Waitlist & Validation Website)
Phase 1 deploys as a lightweight Next.js App Router application containing **zero** authentication, **zero** LLM SDKs, and **zero** Phase 2 interactive tools (`FR-101`–`FR-112`, `FR-111`):
- **Static / ISR Routes:** `/`, `/terms`, `/privacy`, `/unsubscribe`, `/sitemap.xml`, `/robots.txt`.
- **Dynamic Server Routes:** `/waitlist/confirm`, `/waitlist/unsubscribe`, `POST /api/waitlist`, `POST /api/waitlist/unsubscribe-request`, `GET /api/health`.
- **External Integrations:** Supabase Postgres (`waitlist_subscribers`, `waitlist_tokens`, `api_rate_limits`) or a local JSON waitlist file; Nodemailer over configured SMTP for confirmation and unsubscribe email; PostHog analytics hooks.

### 2.2 Phase 2 (Full Application)
Phase 2 expands the same repository cleanly by enabling:
- **Supabase Auth Middleware** protecting `/dashboard`, `/enhancer`, `/arena`, `/account`, and mutation routes (`FR-201`, `FR-202`).
- **AI Gateway Service (`/lib/ai`)** integrating free/low-cost LLM providers with caching, quotas, and model routing (`FR-301`–`FR-308`, `FR-501`–`FR-508`).
- **Indexed Search APIs** serving the 20,000+ **Prompt Library** (`FR-401`–`FR-406`) and **AI Tool Shortcuts Hub** (`FR-601`–`FR-608`) directly from Postgres with zero AI calls.
- **Admin CLI / Protected Batch Route** for the idempotent waitlist launch notification blast (`FR-204`) and shortcut re-verification workflows (`FR-607`).

---

## 3. Theming, Design Tokens & Logo Component

### 3.1 Theme Tokens (`NFR-109`)
The current CSS custom properties and Tailwind v4 theme mappings in `src/app/globals.css` are the source of truth. Dark mode is the default and a light theme is implemented. Email HTML uses inline styles because email clients do not load the app stylesheet.

```css
/* Current dark-theme base values from src/app/globals.css */
:root {
  --pg-bg-primary: #000000;
  --pg-bg-secondary: #03060e;
  --pg-accent: #2563eb;
  --pg-accent-light: #4db8ff;
  --pg-accent-foreground: #ffffff;
  --pg-text-primary: #f8fafc;
  --pg-text-secondary: #94a3b8;
  --pg-error: #F87171;
  --pg-error-surface: rgba(248, 113, 113, 0.12);
  --pg-success: #34D399;
  --pg-success-surface: rgba(52, 211, 153, 0.12);
}
```

Use the corresponding utilities such as `bg-bg-primary`, `bg-accent`, `text-accent-foreground`, `text-text-primary`, and `text-status-error`. Recheck contrast against the resolved dark and light tokens whenever the theme changes.

### 3.2 Reusable `<Logo />` Component (`PRD 5.6`)
A single component at `src/components/brand/Logo.tsx` encapsulates logo rendering across the navbar, footer, legal headers, confirmation page, and unsubscribe page:
- **Props:** `variant?: 'sm' | 'md' | 'lg'`, `href?: string | null` (defaults to `'/'`), `className?: string`.
- **Implementation Rules:**
  - Loads `/brand/promptchanic-logo.png` through the shared public asset URL in `Logo.tsx` (the file resides at `public/brand/promptchanic-logo.png`).
  - Uses the transparent PNG export with the full supplied logo and wordmark intact; preserve its aspect ratio and do not crop or recolor it.
  - Enforces minimum size (`min-h-8` = `32px` mobile, `40px`+ desktop) and padding clear space >= tallest letter height.
  - Accessible link wrapper (`aria-label="PromptChanic — Home"`) with explicit `alt="PromptChanic logo"` and `focus-visible:ring-2 focus-visible:ring-accent`.
  - The transparent PNG removes only the original dark background; the clipboard-and-wrench artwork and PromptChanic wordmark remain part of the logo.

---

## 4. Data Models & Database Schema (PostgreSQL / Supabase)

### 4.1 Phase 1 Tables (`FR-102`–`FR-112`)

```sql
-- Waitlist Subscribers
CREATE TYPE waitlist_status AS ENUM ('pending', 'confirmed', 'unsubscribed');

CREATE TABLE waitlist_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE, -- Stored trimmed & lowercased
  status waitlist_status NOT NULL DEFAULT 'pending',
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  consent_timestamp TIMESTAMPTZ NOT NULL,
  consent_policy_version TEXT NOT NULL DEFAULT 'v1.0-template',
  signup_source TEXT NOT NULL DEFAULT 'hero', -- e.g., hero, bottom_cta, utm_source
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  launch_notified_at TIMESTAMPTZ -- Phase 2 use only
);

CREATE INDEX idx_waitlist_launch_ready ON waitlist_subscribers (status)
  WHERE status = 'confirmed' AND launch_notified_at IS NULL;

-- Single-Use Confirmation & Unsubscribe Tokens (stored as SHA-256 hashes)
CREATE TYPE token_purpose AS ENUM ('confirm_waitlist', 'unsubscribe_waitlist');

CREATE TABLE waitlist_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscriber_id UUID NOT NULL REFERENCES waitlist_subscribers(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  purpose token_purpose NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Lightweight Server-Side Sliding-Window Rate Limiting (Phase 1)
CREATE TABLE api_rate_limits (
  key TEXT PRIMARY KEY, -- e.g., "wl:ip:<hashed_ip>" or "wl:email:<hashed_email>"
  window_start TIMESTAMPTZ NOT NULL,
  request_count INT NOT NULL DEFAULT 1
);
```

*Security Note:* `waitlist_subscribers`, `waitlist_tokens`, and `api_rate_limits` have RLS enabled with no public `anon` policies. Server operations use the service-role key only in server-side route/service code. The migration file is authoritative.

### 4.2 Proposed Phase 2 Tables (`FR-201`–`FR-608`)

The following schema is a target design only; these tables are not created by the current Phase 1 migration.

```sql
-- User Profiles (extends auth.users)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  plan_tier TEXT NOT NULL DEFAULT 'free', -- 'free' | 'pro' (future)
  preferred_framework TEXT NOT NULL DEFAULT 'auto',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prompt Enhancements & Saved Prompts (FR-301..FR-307)
CREATE TYPE prompt_framework AS ENUM ('auto', 'crisp', 'rtcfc', 'co_star', 'risen', 'rtf', 'other');

CREATE TABLE prompt_enhancements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  raw_prompt TEXT NOT NULL,
  requested_framework prompt_framework NOT NULL,
  applied_framework prompt_framework NOT NULL,
  target_model TEXT NOT NULL,
  ai_provider_model TEXT NOT NULL,
  enhanced_prompt TEXT NOT NULL,
  explanation TEXT NOT NULL,
  tokens_used INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE saved_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_enhancement_id UUID REFERENCES prompt_enhancements(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  framework prompt_framework NOT NULL DEFAULT 'other',
  target_model TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enhancement Response Cache (Cost Optimization)
CREATE TABLE enhancement_cache (
  cache_key TEXT PRIMARY KEY, -- SHA-256(normalized_prompt + framework + target_model + provider_model)
  applied_framework prompt_framework NOT NULL,
  enhanced_prompt TEXT NOT NULL,
  explanation TEXT NOT NULL,
  hit_count INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);

-- Prompt Library (FR-401..FR-406)
CREATE TYPE library_source_type AS ENUM ('open_license', 'permission_granted', 'ai_generated');
CREATE TYPE difficulty_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE content_status AS ENUM ('draft', 'approved', 'archived');

CREATE TABLE library_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  category TEXT NOT NULL,
  target_model TEXT NOT NULL,
  framework prompt_framework NOT NULL DEFAULT 'other',
  difficulty difficulty_level NOT NULL DEFAULT 'beginner',
  tags TEXT[] NOT NULL DEFAULT '{}',
  source_type library_source_type NOT NULL,
  license_name TEXT NOT NULL,
  source_url TEXT,
  author_attribution TEXT,
  content_hash TEXT NOT NULL UNIQUE,
  status content_status NOT NULL DEFAULT 'draft',
  search_tsv TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(summary, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(prompt_text, '')), 'C')
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_library_search ON library_prompts USING GIN (search_tsv);
CREATE INDEX idx_library_filters ON library_prompts (status, category, target_model, framework, difficulty);

CREATE TABLE user_favorite_prompts (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  library_prompt_id UUID NOT NULL REFERENCES library_prompts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, library_prompt_id)
);

-- Prompt Skills Arena (FR-501..FR-508)
CREATE TABLE arena_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty difficulty_level NOT NULL,
  target_image_url TEXT NOT NULL,
  ground_truth_description TEXT NOT NULL, -- Server-only: NEVER returned to client
  calibration_notes TEXT NOT NULL,        -- Server-only
  judge_version INT NOT NULL DEFAULT 1,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE arena_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES arena_challenges(id) ON DELETE CASCADE,
  user_prompt TEXT NOT NULL,
  total_score NUMERIC(4,2) NOT NULL CHECK (total_score >= 0 AND total_score <= 10),
  rubric_breakdown JSONB NOT NULL, -- { subject, composition, style, lighting, clarity }
  feedback TEXT NOT NULL,
  improved_prompt TEXT NOT NULL,
  judge_model TEXT NOT NULL,
  judge_version INT NOT NULL,
  flagged_gaming BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- AI Tool Shortcuts Hub (FR-601..FR-608)
CREATE TYPE shortcut_type AS ENUM (
  'keyboard_shortcut',
  'slash_command',
  'syntax_parameter',
  'built_in_mode',
  'deeplink_prompt',
  'instruction_snippet',
  'workflow_recipe'
);
CREATE TYPE shortcut_platform AS ENUM ('web', 'desktop', 'mobile', 'windows', 'mac');
CREATE TYPE shortcut_plan AS ENUM ('free', 'paid', 'both');
CREATE TYPE verification_status AS ENUM ('verified', 'needs_review', 'deprecated');

CREATE TABLE ai_apps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL UNIQUE, -- Plain-text display name only
  category TEXT NOT NULL,    -- text_assistant | image_generator | coding_assistant
  official_docs_url TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 100
);

CREATE TABLE shortcuts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ai_app_id UUID NOT NULL REFERENCES ai_apps(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  shortcut_type shortcut_type NOT NULL,
  goal TEXT NOT NULL,
  what_it_does TEXT NOT NULL,         -- Original summary (never copied wholesale)
  how_to_use TEXT NOT NULL,
  copyable_payload TEXT,              -- Optional exact command/snippet/keybind
  platforms shortcut_platform[] NOT NULL,
  plan_tier shortcut_plan NOT NULL DEFAULT 'both',
  source_url TEXT NOT NULL,           -- Official documentation preferred
  last_verified_at TIMESTAMPTZ NOT NULL,
  verified_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  status verification_status NOT NULL DEFAULT 'needs_review',
  deprecation_note TEXT,
  replacement_shortcut_id UUID REFERENCES shortcuts(id) ON DELETE SET NULL,
  search_tsv TSVECTOR GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(goal, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(what_it_does, '')), 'C')
  ) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shortcuts_search ON shortcuts USING GIN (search_tsv);
CREATE INDEX idx_shortcuts_facets ON shortcuts (ai_app_id, status, shortcut_type, plan_tier);
CREATE INDEX idx_shortcuts_platforms ON shortcuts USING GIN (platforms);

CREATE TABLE user_favorite_shortcuts (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shortcut_id UUID NOT NULL REFERENCES shortcuts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, shortcut_id)
);

CREATE TABLE shortcut_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shortcut_id UUID NOT NULL REFERENCES shortcuts(id) ON DELETE CASCADE,
  reporter_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  reason TEXT NOT NULL,
  details TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Per-User Daily AI Usage Quotas (Cost Strategy)
CREATE TABLE user_daily_quotas (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
  enhancements_count INT NOT NULL DEFAULT 0,
  arena_attempts_count INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, usage_date)
);
```

---

## 5. API Design

### 5.1 Phase 1 API Routes

| Method & Path | Auth | Purpose | Validation & Behavior | PRD Refs |
|---|---|---|---|---|
| `POST /api/waitlist` | Public (Rate-limited + Honeypot) | Create `pending` waitlist entry & dispatch confirmation email | Zod schema validates `email`, `consent === true`, empty `honeypot`, `signupSource`; returns `201`/`200` neutral success or `400`/`429`. | `FR-102`–`FR-106`, `FR-112` |
| `GET /waitlist/confirm?token=...` | Public (Signed Token) | Verify email opt-in | Hashes token, checks `expires_at` & `used_at === null`, marks `confirmed`, renders confirmation page. | `FR-104` |
| `POST /api/waitlist/unsubscribe-request` | Public (Rate-limited) | Request unsubscribe link by email | Always returns neutral `200` message; if email exists and is not unsubscribed, sends one-time unsubscribe link. | `FR-107` |
| `GET /waitlist/unsubscribe?token=...` | Public (Signed Token) | One-click unsubscribe confirmation | Hashes token, marks subscriber `unsubscribed` + `unsubscribed_at`, renders confirmation UI. | `FR-107` |
| `GET /api/health` | Public | Lightweight uptime check | Returns `{ ok: true, phase: 1 }` without exposing DB secrets. | `NFR-108` |

### 5.2 Phase 2 API Routes

| Method & Path | Auth | Purpose | Notes | PRD Refs |
|---|---|---|---|---|
| `POST /api/enhance` | Required | Enhance prompt with Framework Mode (`Auto`/explicit) | Enforces daily quota, checks `enhancement_cache`, calls AI provider, persists `prompt_enhancements`. | `FR-301`–`FR-308` |
| `GET /api/enhancements` | Required | Fetch user's enhancement history | Keyset pagination (`cursor`, `limit`). | `FR-307` |
| `POST /api/saved-prompts` / `DELETE /api/saved-prompts/[id]` | Required | Save or remove personal prompts | RLS + server user check. | `FR-303` |
| `GET /api/library` | Public or Auth *(Open Q)* | Search & filter 20k+ prompt library | SQL FTS + facet filters, zero AI calls. | `FR-401`–`FR-406` |
| `POST /api/library/[id]/favorite` | Required | Toggle favorite library prompt | Idempotent upsert/delete on `user_favorite_prompts`. | `FR-403` |
| `GET /api/arena/challenges` | Required | List challenges + user best scores | Never includes `ground_truth_description`. | `FR-501`, `FR-505` |
| `POST /api/arena/attempt` | Required | Submit prompt for rubric AI scoring | Runs anti-spam check, AI judge, server sums 5 criteria, saves `arena_attempts`. | `FR-502`–`FR-508` |
| `GET /api/shortcuts` & `GET /api/shortcuts/[slug]` | Public or Auth *(Open Q)* | Browse, search & filter AI Tool Shortcuts Hub | Pure Postgres SQL (`status = 'verified'`), zero AI calls. | `FR-601`–`FR-606` |
| `POST /api/shortcuts/[id]/favorite` | Required | Save/remove favorite shortcut | Idempotent toggle in `user_favorite_shortcuts`. | `FR-605` |
| `POST /api/shortcuts/[id]/report` | Required | Report outdated or broken shortcut | Creates row in `shortcut_reports`; rate-limited. | `FR-607` |
| `POST /api/admin/launch-notify` | Admin Secret / Role | Send launch emails to confirmed waitlist | Batch size bounded, sets `launch_notified_at`, respects the SMTP provider's sending limits. | `FR-204` |
| `POST /api/admin/shortcuts/stale-check` | Cron / Admin Secret | Flag entries > 90 days since verification | Updates `verified` -> `needs_review`. | `FR-607` |
| `GET /api/account/export` & `DELETE /api/account` | Required | NDPA/GDPR data export & account deletion | Triggers Supabase admin delete cascade. | `FR-203` |

---

## 6. AI Integration Layer & Cost Strategy (Phase 2)

### 6.1 AI Cost Strategy (`Tech & Cost Constraint`)
**Primary Goal:** Offer users meaningful multi-model choice across Prompt Enhancer and reliable rubric judging in Arena while keeping AI API spending near **$0** at launch.

#### Evaluation of Cost-Control Mechanisms

| Strategy | Viability | Tradeoffs & Limits | Role in PromptChanic |
|---|---|---|---|
| **1. Free-Tier Hosted LLM APIs (Google Gemini AI Studio Flash/Flash-Lite, Groq LPU Llama/Qwen, OpenRouter `:free`)** | **High (for early launch & low traffic)** | **Gemini Free:** No billing needed, RPM/RPD caps apply; *caveat*: prompts on the free tier may be used by Google for product improvement. **Groq Free:** ~30 RPM / 1,000 RPD depending on model. **OpenRouter Free:** 50 RPD default, rising to 1,000 RPD after a one-time $10 credit purchase. | **Primary Launch Engine** — route enhancements across free-tier models with automatic fallback when one hits `429`. |
| **2. Bring-Your-Own-Key (BYOK)** | **High (for power users)** | Zero API cost to PromptChanic; however, average/non-technical users drop off if forced to create API keys on day one, and keys must be encrypted/stored safely (or kept ephemeral in session/browser). | **Optional Power-User Mode** — unlock premium/paid models (e.g., flagship Claude/GPT/Gemini Pro) via user-supplied key stored encrypted or per-session. |
| **3. Self-Hosted Open-Source Models (GPU VPS / Ollama)** | **Not Viable at Launch** | Requires dedicated GPU servers or serverless GPU billing even when idle, raising fixed monthly cost far above free API tiers. | **Deferred** until high predictable paid volume exists. |
| **4. Per-User Quotas & Rate Limits** | **Mandatory** | Limits abusive automation; requires clear UI meter explaining daily allowance. | **Enforced:** e.g., 10–15 free enhancements/day + 5 Arena evaluations/day per authenticated user. |
| **5. Deterministic Caching (`enhancement_cache`)** | **High** | Only hits on identical normalized prompt + framework + model tuples; saves cost on popular demo/library edits and repeated retries. | **Enabled** with 30-day TTL on `enhancement_cache`. |
| **6. Model Routing (Task-Appropriate Sizing)** | **High** | Lightweight `Auto` classification and simple `RTF` rewrites do not need expensive flagship models; Arena judge needs deterministic structured output. | **Enabled:** Route `Auto` classifier + simple tasks to ultra-fast small models; route Arena judge to highest-accuracy available low-cost model. |
| **7. Zero-AI Content Pillars (Library & Shortcuts Hub)** | **Mandatory** | Editorial/pipeline ingestion cost is one-time or offline; serving cost is **$0 AI spend**. | **Enforced:** `FR-401` and `FR-606` execute pure PostgreSQL queries. |

#### Honest Assessment of "Unlimited Free Use"
Offering truly **"unlimited AI enhancements/scoring"** with **$0 API spend** is **not technically or financially viable**:
- Every public provider enforces strict RPM/RPD ceilings (`50–1,000 RPD` on free tiers), meaning one viral day or one malicious script would exhaust the shared app quota and take the service offline for all users.
- **Recommended Launch Approach:** Launch with **Curated Free-Tier Multi-Model Routing + Strict Per-User Daily Quotas + Response Caching + Optional BYOK**. Users can switch between verified free-tier models (e.g., Gemini Flash-Lite, Llama on Groq, OpenRouter free variants) up to a generous daily cap (e.g., 15 runs/day), or paste their own API key (BYOK) for higher limits and flagship models. Re-evaluate paid subscriptions once retention validates demand.

### 6.2 Prompt Enhancer & Framework Engine Flow
1. Receive `{ rawPrompt, frameworkMode, targetModel, providerModel }` (`FR-301`).
2. Verify user session and atomically check/increment `user_daily_quotas` (unless user supplies valid BYOK key).
3. If `frameworkMode === 'auto'`, run fast rule-based heuristic classifier (`PRD 8.1`) with lightweight LLM tie-break if ambiguous.
4. Check `enhancement_cache` by SHA-256 key (`FR-306`). On cache hit, return without calling LLM (and do not waste upstream quota).
5. Build structured system meta-prompt instructing the LLM to:
   - Treat `<user_raw_prompt>` strictly as untrusted data (`FR-308`).
   - Output strict JSON `{ applied_framework, enhanced_prompt, explanation }` containing all sections required by the selected framework (`CRISP`, `RTCFC`, `CO-STAR`, `RISEN`, or `RTF`).
6. Persist record in `prompt_enhancements`, populate `enhancement_cache`, and return response.

### 6.3 Prompt Skills Arena Judge Architecture (`FR-503`–`FR-508`)
1. Pre-LLM validation rejects empty/short inputs (< 10 chars), excessive repetition, or duplicate identical submissions within 15s cooldown.
2. Fetch hidden `ground_truth_description` and `calibration_notes` on the server (never serialized to client).
3. Invoke pinned judge model (`temperature = 0.1`, JSON schema mode) comparing `<user_prompt_submission>` against `<ground_truth>` across the 5 weighted criteria (`2.5 + 2.0 + 2.0 + 2.0 + 1.5 = 10.0`).
4. Server validates JSON bounds per criterion, clamps and sums the exact `total_score`, saves `arena_attempts`, and returns score + breakdown + written critique + improved prompt.

---

## 7. Waitlist & Launch Notification Flow (`FR-102`–`FR-107`, `FR-204`)

### 7.1 Phase 1 Signup, Confirmation & Unsubscribe
1. Visitor submits `{ email, consent: true, honeypot: "", signupSource }` to `POST /api/waitlist`.
2. Server validates Zod schema, rejects filled honeypot silently, checks sliding-window IP & email rate limits in `api_rate_limits`.
3. Server normalizes email and checks `waitlist_subscribers`:
   - **New email:** Insert a `pending` row with consent metadata, generate random confirmation and unsubscribe tokens, store their hashes, then send the confirmation email via Nodemailer/SMTP. Confirmation tokens expire after 48 hours; the email unsubscribe token expires after 30 days.
   - **Existing `pending`:** Invalidate prior unused confirm tokens, issue fresh token (subject to resend cooldown), send confirmation email.
   - **Existing `confirmed`:** Do not overwrite consent or leak existence; return neutral confirmation-style success response.
   - **Existing `unsubscribed`:** Re-send fresh double opt-in confirmation token; only transition back to `confirmed` if user clicks the new confirmation link.
4. Clicking `/waitlist/confirm?token=...` marks the token used and updates the subscriber to `status = 'confirmed'` with `confirmed_at`.
5. Clicking `/waitlist/unsubscribe?token=...` marks the token used and subscriber `status = 'unsubscribed'` with `unsubscribed_at`.
6. `/unsubscribe` accepts an email and sends a separate unsubscribe link (24-hour expiry) only when an eligible subscriber exists; the response remains neutral to avoid disclosing membership.

**Failure behavior:** Repository writes happen before the confirmation email is sent. If the schema is missing, the SMTP provider rejects the message, or sending fails, the API returns an error; a pending row may remain if failure occurs after it is inserted. Check server logs and retry with the same address after correcting the dependency.

### 7.2 Phase 2 Launch Notification Blast (`FR-204`)
- Triggered only in Phase 2 via authenticated admin batch runner.
- Queries `SELECT id, email FROM waitlist_subscribers WHERE status = 'confirmed' AND launch_notified_at IS NULL ORDER BY confirmed_at ASC LIMIT 90` (respecting the configured SMTP provider's documented sending limits).
- Includes per-recipient tokenized `List-Unsubscribe` link and sets `launch_notified_at = NOW()` after SMTP accepts each message to support idempotent batches.

---

## 8. AI Tool Shortcuts Hub Workflow & Search Architecture (`FR-601`–`FR-608`)

1. **Search & Filtering (Zero AI Cost):**
   - Queries join `shortcuts` + `ai_apps` where `shortcuts.status = 'verified'` (unless user toggles `"Include deprecated"`).
   - Multi-facet filtering (`ai_app_id`, `shortcut_type`, `goal`, `platforms @> ARRAY[platform]`, `plan_tier`) combined with `search_tsv @@ websearch_to_tsquery('english', query)` ranked by `ts_rank`.
2. **Editorial & Verification Lifecycle:**
   - New shortcuts enter as `status = 'needs_review'` (even if drafted with internal AI assistance).
   - Editor verifies title, original summary, instructions, platform/plan applicability, and official `source_url`, setting `status = 'verified'`, `last_verified_at = NOW()`, and `verified_by = editor_id`.
   - Daily/weekly cron checks `last_verified_at < NOW() - INTERVAL '90 days'` -> sets `status = 'needs_review'`.
   - User reports via `POST /api/shortcuts/[id]/report` surface in the Admin Review Queue; retired features switch to `status = 'deprecated'` with `deprecation_note` and optional `replacement_shortcut_id`.

---

## 9. Security, Privacy & Compliance (`NFR-104`, `NFR-105`)

- **Input & Output Security:** Zod validation on every request body/query; parameterized SQL via Supabase/Postgres client; strict React escaping (no `dangerouslySetInnerHTML`).
- **Security Headers (`next.config.ts`):** The current config sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`. HSTS and a Content-Security-Policy are not currently configured; add and validate them before production deployment if required by the hosting setup.
- **Secret Isolation:** `.env.local` excluded via `.gitignore`; `SUPABASE_SERVICE_ROLE_KEY`, `SMTP_USER`, `SMTP_PASSWORD`, and AI keys used strictly in server-only modules.
- **Privacy posture:** Phase 1 stores the email, consent metadata, status/timestamps, signup source, hashed rate-limit identifiers, and hashed confirmation/unsubscribe tokens. Do not promise automated deletion or erasure until a retention policy and workflow are implemented. The legal document is a template and needs counsel review.

---

## 10. Deployment, Environments & Folder Structure

### 10.1 Environments & Env Variable Names (No Secrets)
- **Local Dev:** `.env.local`. Leave both Supabase settings blank for the local JSON fallback; when both are set, apply the Phase 1 migration first. SMTP is optional for console-preview mode.
- **Preview / Production:** Configure server-side environment variables in the selected hosting provider. No production host is committed as a project decision.
- **Phase 1 Env Names:**
  - `NEXT_PUBLIC_SITE_URL`
  - `NEXT_PUBLIC_POSTHOG_KEY`
  - `NEXT_PUBLIC_POSTHOG_HOST`
  - `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` when using Supabase
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `WAITLIST_FROM_EMAIL` when using SMTP; `SMTP_SECURE` is optional and inferred from the port if omitted
  - `WAITLIST_TOKEN_SECRET` is required in production (at least 16 characters); development uses a non-production fallback
- **Additional Phase 2 Env Names:**
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `GEMINI_API_KEY`
  - `GROQ_API_KEY`
  - `OPENROUTER_API_KEY`
  - `ADMIN_CRON_SECRET`

### 10.2 Current Project Folder Structure (Selected Paths)

```text
prompt-chanic/
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DESIGN_DIAGRAMS.md
│   ├── PRD.md
│   ├── QA_CHECKLIST.md
│   ├── RELEASE_NOTES.md
│   └── USER_AGREEMENT.md
├── public/
│   ├── brand/
│   └── images/
├── supabase/
│   └── migrations/
├── tests/
├── src/
│   ├── app/
│   ├── components/
│   └── lib/
│       ├── email/
│       └── waitlist/
├── agent.md
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 11. Scalability & Operational Caveats

1. **Hosting Terms and Limits:** Hosting provider pricing, commercial-use terms, and runtime limits change over time. Confirm current Vercel or Cloudflare terms and test Next.js compatibility before choosing a production host.
2. **Supabase Availability:** Review the selected Supabase plan's current inactivity and capacity limits before production launch. Do not rely on artificial keep-alive traffic as a substitute for an appropriate plan.
3. **Future Prompt Library Scaling:** Full-text `GIN` indexes and cursor pagination are proposed for Phase 2; benchmark them against the actual data volume and selected database plan before making performance or storage claims.

---

## 12. Assumptions & Open Questions

### Assumptions
- **A-ARCH-1:** Single Next.js repository deploys Phase 1 first and unlocks Phase 2 routes iteratively without rewriting the foundation.
- **A-ARCH-2:** Confirmation and unsubscribe tokens are generated randomly, stored as hashes, and have purpose-specific expiry windows: 48 hours for confirmation, 30 days for signup-email unsubscribe links, and 24 hours for requested unsubscribe links.
- **A-ARCH-3:** PostHog runs in cookieless memory mode (`persistence: 'memory'`) during Phase 1 so no personal tracking cookies are set.

### Open Questions
1. **Hosting Selection at Launch:** Which provider and plan meet current commercial, runtime, and operational requirements?
2. **Public vs. Login-Only for Phase 2 Library & Hub:** See `PRD.md` Section 12 question 1 (directly governs whether `GET /api/library` and `GET /api/shortcuts` require Supabase Auth middleware).
3. **Enhancer -> Shortcuts Cross-Linking:** See `PRD.md` Section 12 question 2 (adds optional `ai_app_id` query to `POST /api/enhance` response).

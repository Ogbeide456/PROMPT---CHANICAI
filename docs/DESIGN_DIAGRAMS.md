# Visual Design, Diagrams & Wireframes — PromptChanic

> **Document Status:** Current Phase 1 routes and flows are distinguished from conceptual Phase 2 diagrams below. Wireframes are illustrative and are not pixel-accurate specifications of the current UI.
> **Theme source of truth:** [src/app/globals.css](../src/app/globals.css). Dark mode is the default; light mode is implemented. Core dark tokens include background `#000000` / `#03060E`, accent `#2563EB`, accent light `#4DB8FF`, primary text `#F8FAFC`, and secondary text `#94A3B8`. The old wireframe color callouts below are historical design references, not current CSS values.
> **Implementation boundary:** The Prompt Enhancer, Library, Arena, Shortcuts Hub, accounts, and AI flows are planned Phase 2 features, not shipped functionality.

---

## 1. Sitemaps

### 1.1 Phase 1 Sitemap (MVP — Waitlist & Validation Website)

```mermaid
flowchart TD
    Root["/ Landing Page (Hero, 4 Pillars, Frameworks, Feature Previews, FAQ, Bottom CTA)"]
    Root --> Confirm["/waitlist/confirm (Token Email Verification)"]
    Root --> UnsubReq["/unsubscribe (Request Unsubscribe Link)"]
    Root --> UnsubTok["/waitlist/unsubscribe (One-Click Token Unsubscribe)"]
    Root --> Terms["/terms (Terms of Use Template)"]
    Root --> Privacy["/privacy (Privacy Policy Template)"]
    Root --> SEO["/sitemap.xml & /robots.txt"]
    Root --> Health["GET /api/health"]
    Root --> Signup["POST /api/waitlist"]
    Root --> UnsubRequest["POST /api/waitlist/unsubscribe-request"]
```

### 1.2 Full App Sitemap (Phase 2)

```mermaid
flowchart TD
    Home["/ Public Landing or App Entry"]
    Home --> Auth["/login & /signup (Email + Google OAuth)"]
    Home --> Legal["/terms, /privacy, /unsubscribe"]

    Auth --> Dash["/dashboard (Overview, Quotas, Recent Activity)"]
    Dash --> Enh["/enhancer (Prompt Enhancer + Framework Mode)"]
    Dash --> Lib["/library (20k+ Prompt Library & Favorites)"]
    Dash --> Arena["/arena (Prompt Skills Arena Hub)"]
    Arena --> ArenaRun["/arena/challenge-slug (Attempt + Results Screen)"]
    Dash --> Hub["/shortcuts (AI Tool Shortcuts Hub — App List & Filters)"]
    Hub --> HubApp["/shortcuts/app-slug (Per-App Shortcuts List)"]
    HubApp --> HubDetail["/shortcuts/app-slug/shortcut-slug (Shortcut Detail & Report)"]
    Dash --> Saved["/saved (Saved Prompts, Library Favorites, Shortcut Favorites)"]
    Dash --> Account["/account (Profile, Data Export, Delete Account)"]

    Admin["/admin (Protected Operator Tools)"]
    Admin --> AdminHub["/admin/shortcuts (Verify, Re-Verify, Deprecate, Reports)"]
    Admin --> AdminLaunch["/admin/launch (Waitlist Launch Notification Job)"]
```

> **Access Note:** Public vs. login-only access for `/library` and `/shortcuts` is tracked in Section 6 (Assumptions & Open Questions).

---

## 2. User Flow Diagrams

### 2.1 Waitlist Signup, Confirmation & Unsubscribe (`FR-102`–`FR-107`)

```mermaid
flowchart TD
    V["Visitor lands on /"] --> Fill["Enters email + checks Consent box"]
    Fill --> Submit["Clicks Join Waitlist"]
    Submit --> Honeypot{"Honeypot filled or rate-limited?"}
    Honeypot -- Yes --> SafeDrop["Reject silently or return 429 friendly message"]
    Honeypot -- No --> Validate{"Valid email & consent true?"}
    Validate -- No --> InlineErr["Show Error #F87171 inline message"]
    Validate -- Yes --> CheckDB{"Email status in DB?"}
    CheckDB -- Confirmed --> NeutralMsg["Show friendly 'You are already registered' notice"]
    CheckDB -- "New / Pending / Unsubscribed" --> Upsert["Create/update pending + issue hashed 48h token"]
    Upsert --> SendEmail["Send double opt-in email via Nodemailer/SMTP"]
    SendEmail --> CheckInbox["Show 'Check your inbox' state"]
    CheckInbox --> ClickConfirm["User clicks /waitlist/confirm?token=..."]
    ClickConfirm --> ValidTok{"Token valid & unexpired?"}
    ValidTok -- Yes --> Confirmed["Mark confirmed + confirmed_at -> Show Success #34D399"]
    ValidTok -- No --> Expired["Show expired token message + re-submit link"]
    SendEmail --> ClickUnsub["User clicks /waitlist/unsubscribe?token=..."]
    ClickUnsub --> UnsubDone["Mark unsubscribed + unsubscribed_at -> Show Unsubscribed screen"]
```

### 2.2 Prompt Enhancement Flow (`FR-301`–`FR-308`)

```mermaid
flowchart TD
    U["Logged-in user opens /enhancer"] --> Input["Pastes plain prompt + picks Framework (Auto or CRISP/RTCFC/CO-STAR/RISEN/RTF) + Target Model"]
    Input --> Click["Clicks Generate Better Prompt"]
    Click --> Quota{"Within daily quota or BYOK?"}
    Quota -- No --> QuotaMsg["Show daily limit message + reset time / BYOK option"]
    Quota -- Yes --> Router["If Auto -> classify best framework"]
    Router --> Cache{"Hit in enhancement_cache?"}
    Cache -- Yes --> ReturnRes["Return cached enhanced_prompt + applied_framework + explanation"]
    Cache -- No --> CallLLM["Call configured free/low-cost LLM with delimited prompt"]
    CallLLM --> SaveHist["Store prompt_enhancements + populate cache"]
    SaveHist --> ReturnRes
    ReturnRes --> Actions["User clicks Copy, Regenerate, or Save to Saved Prompts"]
```

### 2.3 Prompt Library Browsing Flow (`FR-401`–`FR-406`)

```mermaid
flowchart TD
    Start["User opens /library"] --> Browse["Type search query + select Category, Target Model, Framework, Difficulty"]
    Browse --> Query["Postgres GIN full-text + facet query (Zero AI cost)"]
    Query --> Grid["Display paginated prompt cards with license & attribution"]
    Grid --> CardAct{"User Action"}
    CardAct -- Copy --> CopyDone["Copy prompt + show Success #34D399 toast"]
    CardAct -- Favorite --> AuthFav{"Logged in?"}
    AuthFav -- Yes --> ToggleFav["Save/remove in user_favorite_prompts"]
    AuthFav -- No --> PromptLogin["Prompt sign-in to save"]
    CardAct -- "Open in Enhancer" --> PreFill["Redirect to /enhancer?draft=..."]
```

### 2.4 Prompt Skills Arena Attempt & Scoring Flow (`FR-501`–`FR-508`)

```mermaid
flowchart TD
    Pick["User opens /arena and selects Challenge + Difficulty"] --> View["Views target output image (hidden ground truth stays on server)"]
    View --> Write["Writes prompt and clicks Submit Attempt"]
    Write --> PreCheck{"Passes length, cooldown & anti-spam checks?"}
    PreCheck -- No --> Reject["Show inline validation / cooldown error"]
    PreCheck -- Yes --> Judge["Server sends user prompt + hidden ground truth + 5-part rubric to pinned Judge LLM"]
    Judge --> Parse{"Valid JSON rubric output?"}
    Parse -- No --> Retry["Retry once; if failed return 503 without charging quota"]
    Parse -- Yes --> Sum["Server verifies bounds, sums 5 criteria -> total_score /10"]
    Sum --> Persist["Save arena_attempts + update progress stats"]
    Persist --> Result["Show Score /10, 5-bar Breakdown, Feedback & Improved Prompt"]
```

### 2.5 Launch Notification Flow (`FR-204`)

```mermaid
flowchart TD
    Trigger["Founder triggers Phase 2 launch batch job"] --> Fetch["Select confirmed subscribers where launch_notified_at IS NULL (bounded batch)"]
    Fetch --> Send["Send launch invite via SMTP with List-Unsubscribe token"]
    Send --> Ok{"Send succeeded?"}
    Ok -- Yes --> Mark["Set launch_notified_at = NOW()"]
    Ok -- No --> LogErr["Log retryable failure without marking notified"]
    Send --> UserClick{"Recipient action"}
    UserClick -- "Clicks Launch CTA" --> Signup["Lands on /signup to create Phase 2 account"]
    UserClick -- "Clicks Unsubscribe" --> OptOut["Sets status = unsubscribed"]
```

### 2.6 AI Tool Shortcuts Hub Browse-and-Copy Flow (`FR-601`–`FR-608`)

```mermaid
flowchart TD
    Start["User opens /shortcuts"] --> SelectApp["Filter/select AI App (e.g., ChatGPT, Claude, Cursor, Midjourney)"]
    SelectApp --> Facets["Apply Search + Type + Goal + Platform + Free/Paid filters"]
    Facets --> DB["Query verified shortcuts from Postgres (Zero AI cost)"]
    DB --> List["Display matching shortcut cards with status & last_verified_at"]
    List --> Act{"User Action"}
    Act -- "Quick Copy" --> Copy["Copy copyable_payload + Success #34D399 toast"]
    Act -- "View Details" --> Detail["Open /shortcuts/app/shortcut with full steps & official source_url"]
    Detail --> DetailAct{"Detail Action"}
    DetailAct -- Favorite --> SaveFav["Toggle user_favorite_shortcuts (if logged in)"]
    DetailAct -- "Report Outdated" --> Report["Submit reason -> creates shortcut_reports review ticket"]
```

---

## 3. Current and Planned System Architecture

```mermaid
flowchart LR
    Browser["User Browser (Next.js React UI + Dark/Light Theme)"]

    subgraph NextApp["Next.js App Router"]
        Pages["Implemented Phase 1 Pages (Landing, Legal, Waitlist Status)"]
        API["Implemented Waitlist Route Handlers (Validation + Honeypot + Rate Limits)"]
        AIGateway["Planned Phase 2 AI Router & Rubric Judge"]
    end

    subgraph DataLayer["Implemented Waitlist Repository (one backend selected by configuration)"]
        Repository["Select Supabase when both server variables are set; otherwise use local JSON"]
        Supabase["Supabase PostgreSQL (when configured and migrated)"]
        Local[".data/waitlist.json fallback"]
        Auth["Planned Phase 2 Supabase Auth"]
    end

    Email["Nodemailer (SMTP delivery or development preview)"]
    Analytics["PostHog (optional, memory persistence)"]
    LLMs["Planned Phase 2 LLM Providers"]

    Browser --> Pages
    Browser --> API
    Browser --> Analytics
    API --> Repository
    Repository --> Supabase
    Repository --> Local
    API --> Email
    API -.-> Auth
    API -.-> AIGateway
    AIGateway -.-> LLMs
```

---

## 4. Database Entity-Relationship Diagram

> **Schema status:** Only `waitlist_subscribers`, `waitlist_tokens`, and `api_rate_limits` are created by the current Phase 1 migration. All account, prompt, arena, quota, and shortcuts entities below are conceptual Phase 2 proposals.

```mermaid
erDiagram
    waitlist_subscribers ||--o{ waitlist_tokens : "has"
    auth_users ||--|| profiles : "extends"
    auth_users ||--o{ prompt_enhancements : "runs"
    auth_users ||--o{ saved_prompts : "owns"
    prompt_enhancements ||--o{ saved_prompts : "can_create"
    auth_users ||--o{ user_favorite_prompts : "favorites"
    library_prompts ||--o{ user_favorite_prompts : "favorited_by"
    auth_users ||--o{ arena_attempts : "submits"
    arena_challenges ||--o{ arena_attempts : "tested_in"
    ai_apps ||--o{ shortcuts : "contains"
    shortcuts ||--o{ user_favorite_shortcuts : "favorited_by"
    auth_users ||--o{ user_favorite_shortcuts : "favorites"
    shortcuts ||--o{ shortcut_reports : "reported_in"
    auth_users ||--o{ user_daily_quotas : "tracked_in"

    waitlist_subscribers {
        uuid id PK
        text email UK
        text status
        boolean consent_given
        timestamptz consent_timestamp
        text consent_policy_version
        text signup_source
        timestamptz created_at
        timestamptz confirmed_at
        timestamptz unsubscribed_at
        timestamptz launch_notified_at
    }

    waitlist_tokens {
        uuid id PK
        uuid subscriber_id FK
        text token_hash UK
        text purpose
        timestamptz expires_at
        timestamptz used_at
    }

    api_rate_limits {
        text key PK
        timestamptz window_start
        int request_count
    }

    auth_users {
        uuid id PK
        text email UK
    }

    profiles {
        uuid id PK
        text display_name
        text plan_tier
        text preferred_framework
    }

    prompt_enhancements {
        uuid id PK
        uuid user_id FK
        text raw_prompt
        text requested_framework
        text applied_framework
        text target_model
        text ai_provider_model
        text enhanced_prompt
        text explanation
        timestamptz created_at
    }

    saved_prompts {
        uuid id PK
        uuid user_id FK
        uuid source_enhancement_id FK
        text title
        text prompt_text
        text framework
    }

    library_prompts {
        uuid id PK
        text slug UK
        text title
        text category
        text target_model
        text framework
        text difficulty
        text source_type
        text license_name
        text source_url
        text content_hash UK
        text status
    }

    arena_challenges {
        uuid id PK
        text slug UK
        text title
        text difficulty
        text target_image_url
        text ground_truth_description
        int judge_version
        boolean is_published
    }

    arena_attempts {
        uuid id PK
        uuid user_id FK
        uuid challenge_id FK
        text user_prompt
        numeric total_score
        jsonb rubric_breakdown
        text feedback
        text improved_prompt
        boolean flagged_gaming
        timestamptz created_at
    }

    ai_apps {
        uuid id PK
        text slug UK
        text name UK
        text category
        text official_docs_url
        boolean is_active
    }

    shortcuts {
        uuid id PK
        uuid ai_app_id FK
        text slug UK
        text title
        text shortcut_type
        text goal
        text what_it_does
        text how_to_use
        text copyable_payload
        text plan_tier
        text source_url
        timestamptz last_verified_at
        text status
    }

    shortcut_reports {
        uuid id PK
        uuid shortcut_id FK
        uuid reporter_user_id FK
        text reason
        timestamptz resolved_at
    }

    user_favorite_prompts {
        uuid user_id PK
        uuid library_prompt_id PK
    }

    user_favorite_shortcuts {
        uuid user_id PK
        uuid shortcut_id PK
    }

    user_daily_quotas {
        uuid user_id PK
        date usage_date PK
        int enhancements_count
        int arena_attempts_count
    }
```

---

## 5. Low-Fidelity Wireframes (Conceptual; Not Pixel-Accurate)

### 5.1 Phase 1 Landing Page (`/`)

```text
+==================================================================================+
| NAVBAR  [Bg: Primary Background #05070D | Bottom divider: Neutral #9AA4B5 35%]   |
|  [LOGO: PromptChanic (exempt colors)]     Pillars   Frameworks   Previews   FAQ   |
|                                                         [ Join Waitlist (#4DB8FF)]|
+==================================================================================+
| HERO SECTION [Bg: Gradient Dark Blue #0B2559 -> Black #05070D]                   |
|   [Badge: "PHASE 1 EARLY ACCESS WAITLIST" — Border #4DB8FF, Text #4DB8FF]        |
|   [H1 (#F2F5FA): "Write Clearer Prompts. Master Every AI Tool."]                 |
|   [Subhead (#9AA4B5): "One workspace to enhance prompts, learn proven frameworks, |
|    explore 20,000+ examples, practice in the Arena, and access verified shortcuts."]|
|                                                                                  |
|   +----------------------------------------------------------------------------+ |
|   | WAITLIST FORM CARD [Bg: #0B2559, Border: #9AA4B5 35%]                      | |
|   |  [Email Input: Bg #05070D, Border #9AA4B5, Text #F2F5FA]                   | |
|   | [ Join Waitlist CTA: Accent fill and theme-appropriate text ]              | |
|   |  [ ] I agree to receive launch updates & accept [Terms] and [Privacy]      | |
|   |      (Checkbox border #9AA4B5, active #4DB8FF; links #4DB8FF; copy #9AA4B5)| |
|   +----------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------------+
| SECTION 2: FOUR PILLARS + FRAMEWORKS [Bg: Black #05070D]                         |
|   [H2 (#F2F5FA): "Four Pillars Built to Level Up Your AI Output"]                |
|   +------------------+ +------------------+ +------------------+ +--------------+|
|   | Prompt Enhancer  | | Prompt Library   | | Skills Arena     | | Shortcuts Hub||
|   | [Card: #0B2559]  | | [Card: #0B2559]  | | [Card: #0B2559]  | | [Card:#0B2559]||
|   | Icon (#4DB8FF)   | | Icon (#4DB8FF)   | | Icon (#4DB8FF)   | | Icon(#4DB8FF)||
|   | Copy (#9AA4B5)   | | Copy (#9AA4B5)   | | Copy (#9AA4B5)   | | Copy(#9AA4B5)||
|   +------------------+ +------------------+ +------------------+ +--------------+|
|   [Framework Chips: Auto | CRISP | RTCFC | CO-STAR | RISEN | RTF]                |
|   [Chip Bg: #0B2559, Border: #4DB8FF/50, Text: #F2F5FA, Descriptions: #9AA4B5]   |
+----------------------------------------------------------------------------------+
| SECTION 3: HOW IT WORKS (3 Steps) [Bg: Dark Blue #0B2559 subtle surface]         |
|   [1. Pick Goal/Framework (#4DB8FF)] -> [2. Enhance or Practice] -> [3. Apply]   |
+----------------------------------------------------------------------------------+
| SECTION 4: PRODUCT PREVIEWS (Planned Phase 2 tools) + ANIMATED TOUR [Bg: Black] |
|   [Animated Feature Tour Player: Play/Pause/Step + Optional Voice Narration Toggle] |
|   +------------------------------------+ +-------------------------------------+ |
|   | MOCKUP: Prompt Enhancer (Gen Img)  | | MOCKUP: Prompt Library (Gen Img)    | |
|   | [Badge: "PREVIEW" #4DB8FF]         | | [Badge: "PREVIEW" #4DB8FF]          | |
|   | [Surface: #0B2559, Text: #F2F5FA]  | | [Surface: #0B2559, Filters:#9AA4B5] | |
|   +------------------------------------+ +-------------------------------------+ |
|   +------------------------------------+ +-------------------------------------+ |
|   | MOCKUP: Prompt Skills Arena (Img)  | | MOCKUP: AI Tool Shortcuts Hub (Img) | |
|   | [Badge: "PREVIEW" #4DB8FF]         | | [Badge: "PREVIEW" #4DB8FF]          | |
|   | [Static Score 8.5/10 Preview]      | | [Generic "Sample shortcut" cards +  | |
|   +------------------------------------+ |  plain-text app labels only]        | |
|                                          +-------------------------------------+ |
+----------------------------------------------------------------------------------+
| SECTION 5: FAQ ACCORDION [Bg: Black #05070D | Items: Bg #0B2559, Border #9AA4B5]|
|   > What is PromptChanic?  > When does full launch happen?  > Is there a free...? |
+----------------------------------------------------------------------------------+
| SECTION 6: BOTTOM WAITLIST CTA [Bg: Gradient #0B2559 -> #05070D]                 |
|   [H2 (#F2F5FA): "Be First in Line When PromptChanic Launches"]                   |
|   [Secondary Waitlist Form (identical token spec as Hero form)]                  |
+----------------------------------------------------------------------------------+
| FOOTER [Bg: Dark Blue #0B2559 | Top divider: #9AA4B5 35%]                        |
|   [LOGO: PromptChanic]   Links (#4DB8FF / #F2F5FA): Terms | Privacy | Unsubscribe |
|   Disclaimer (#9AA4B5): Not affiliated with third-party AI companies.            |
+==================================================================================+
```

### 5.2 Waitlist Form States & Confirmation Page (`/waitlist/confirm`)

```text
STATE A — FORM VALIDATION ERROR:
+---------------------------------------------------------------------+
| [Card Bg: #0B2559]                                                  |
| Email: [ invalid-email          ]  <- Border: Error #F87171         |
|  ! Please enter a valid email address. (Text: Error #F87171)        |
| [ ] I agree to Terms & Privacy     <- Border: Error #F87171         |
|  ! Please confirm consent before joining. (Text: Error #F87171)     |
+---------------------------------------------------------------------+

STATE B — PENDING (CHECK INBOX):
+---------------------------------------------------------------------+
| [Card Bg: #0B2559, Tint: Success rgba(52,211,153,0.12)]             |
| (OK) Almost there! We sent a confirmation link to your email.       |
|      Text: #34D399 heading + #F2F5FA body + #9AA4B5 spam-folder tip |
+---------------------------------------------------------------------+

STATE C — CONFIRMATION PAGE (/waitlist/confirm):
+=====================================================================+
| HEADER [Bg: #05070D]   [LOGO: PromptChanic (links to /)]             |
+---------------------------------------------------------------------+
| [Centered Card: Bg #0B2559, Border #4DB8FF/40]                      |
|   (Check Icon: Success #34D399)                                     |
|   [H1 #F2F5FA: "You're Confirmed on the PromptChanic Waitlist!"]     |
|   [Body #9AA4B5: "We'll email you once Phase 2 launches."]          |
|   [CTA: "Back to Home" — Bg #4DB8FF, Text #05070D]                  |
|   [Link #4DB8FF: "Unsubscribe anytime" -> /waitlist/unsubscribe]    |
+=====================================================================+
```

### 5.3 Phase 2 Dashboard (`/dashboard`)

```text
+==================================================================================+
| TOPBAR [Bg: #05070D]  [LOGO]  Enhancer  Library  Arena  Shortcuts   [User Avatar]|
+-----------------------+----------------------------------------------------------+
| SIDEBAR [Bg: #0B2559] | MAIN CANVAS [Bg: #05070D]                                |
|                       |                                                          |
| * Overview (#4DB8FF)  | [H1 #F2F5FA: "Welcome back"]   [Quota Pill: #9AA4B5]     |
|   Prompt Enhancer     |                                                          |
|   Prompt Library      | +----------------------+ +-----------------------------+ |
|   Skills Arena        | | Quick Enhance CTA    | | Arena Progress Summary      | |
|   Shortcuts Hub       | | [Card: #0B2559]      | | [Card: #0B2559]             | |
|   Saved Prompts       | | [Btn: #4DB8FF/#05070D| | Avg: 7.8/10 | Completed: 6  | |
|   Account Settings    | +----------------------+ +-----------------------------+ |
|                       |                                                          |
|                       | RECENT ENHANCEMENTS & FAVORITE SHORTCUTS [Cards:#0B2559] |
|                       | - Row 1 (#F2F5FA title / #9AA4B5 framework + timestamp)  |
|                       | - Row 2 (#F2F5FA title / #9AA4B5 framework + timestamp)  |
+-----------------------+----------------------------------------------------------+
```

### 5.4 Phase 2 Prompt Enhancer (`/enhancer`)

```text
+==================================================================================+
| TOPBAR [Bg: #05070D]  [LOGO]  Enhancer (Active #4DB8FF)  Library  Arena Shortcuts|
+----------------------------------------+-----------------------------------------+
| LEFT PANE: INPUT [Card: #0B2559]       | RIGHT PANE: OUTPUT [Card: #0B2559]      |
| [H2 #F2F5FA: "Your Plain Prompt"]      | [Header: Enhanced Output]               |
| [Textarea: Bg #05070D, Border #9AA4B5, | [Badge: "Applied: CO-STAR" (#4DB8FF)]   |
|  Text #F2F5FA, Placeholder #9AA4B5]    |                                         |
|                                        | +-------------------------------------+ |
| Framework Mode [Select: #05070D]:      | | [Enhanced Structured Prompt Text]   | |
| (o) Auto  ( ) CRISP  ( ) RTCFC         | | Bg: #05070D, Mono/Sans #F2F5FA      | |
| ( ) CO-STAR  ( ) RISEN  ( ) RTF        | +-------------------------------------+ |
|                                        | [Copy (#4DB8FF/#05070D)] [Regenerate]    |
| Target Model [Dropdown #05070D]        | [Save Prompt (#9AA4B5 outline)]         |
| AI Provider Model [Dropdown #05070D]   |                                         |
|                                        | +-------------------------------------+ |
| [ Generate Better Prompt ]             | | WHAT CHANGED & WHY [Subtle #05070D] | |
| (Bg #4DB8FF, Text #05070D, Bold)       | | Bullet notes (#9AA4B5 / #F2F5FA)     | |
|                                        | +-------------------------------------+ |
+----------------------------------------+-----------------------------------------+
```

### 5.5 Phase 2 Prompt Library (`/library`)

```text
+==================================================================================+
| TOPBAR [Bg: #05070D]  [LOGO]  Enhancer  Library (Active #4DB8FF) Arena Shortcuts |
+----------------------------------------------------------------------------------+
| SEARCH & FILTER BAR [Bg: #0B2559, Border #9AA4B5 35%]                            |
| [Search input: Bg #05070D, Text #F2F5FA] [Search Btn: #4DB8FF / #05070D]         |
| Filters (#05070D dropdowns): [Category] [Target Model] [Framework] [Difficulty]  |
+----------------------------------------------------------------------------------+
| RESULTS GRID (20,000+ Prompt Catalog) [Bg: #05070D]                              |
| +---------------------------+ +---------------------------+ +------------------+ |
| | [Card: #0B2559]           | | [Card: #0B2559]           | | [Card: #0B2559]  | |
| | Title (#F2F5FA)           | | Title (#F2F5FA)           | | ...              | |
| | [CO-STAR] [Beginner]      | | [CRISP] [Intermediate]    | |                  | |
| | Snippet (#9AA4B5)...      | | Snippet (#9AA4B5)...      | |                  | |
| | License: CC BY 4.0 (#9AA4)| | License: In-house         | |                  | |
| | [Copy #4DB8FF] [Save]     | | [Copy #4DB8FF] [Save]     | |                  | |
| +---------------------------+ +---------------------------+ +------------------+ |
| Pagination [Bg #0B2559, Active Page #4DB8FF / #05070D]                           |
+==================================================================================+
```

### 5.6 Phase 2 Prompt Skills Arena (`/arena/[challengeSlug]`)

```text
+==================================================================================+
| TOPBAR [Bg: #05070D]  [LOGO]  Enhancer  Library  Arena (Active #4DB8FF) Shortcuts|
+----------------------------------------+-----------------------------------------+
| LEFT: TARGET OUTPUT [Card: #0B2559]    | RIGHT: YOUR ATTEMPT [Card: #0B2559]     |
| [Badge: "Beginner" #4DB8FF]            | [H2 #F2F5FA: "Write a Prompt to Match"] |
| [H2 #F2F5FA: "Challenge #1: Porch Duo"]| [Textarea: Bg #05070D, Border #9AA4B5,  |
|                                        |  Text #F2F5FA, Placeholder #9AA4B5]     |
| +------------------------------------+ |                                         |
| | [TARGET AI IMAGE ASSET]            | | Rubric Hint (#9AA4B5):                  |
| | (Cat sitting next to a dog)        | | Scored on Subject, Layout, Style,       |
| | Border: #9AA4B5 35%                | | Lighting & Detail, Constraints.         |
| +------------------------------------+ |                                         |
|                                        | [ Submit for AI Score (#4DB8FF/#05070D) ]|
| Past Attempts (#9AA4B5): #1 (6.5/10)   | Cooldown / Daily Limit Note (#9AA4B5)   |
+----------------------------------------+-----------------------------------------+
```

### 5.7 Phase 2 Arena Results Screen (`/arena/[challengeSlug]` — Post-Submission)

```text
+==================================================================================+
| TOPBAR [Bg: #05070D]  [LOGO]  Enhancer  Library  Arena (Active #4DB8FF) Shortcuts|
+----------------------------------------------------------------------------------+
| SCORE HEADER BANNER [Card: #0B2559, Border: #4DB8FF/50]                          |
|   [H1 #F2F5FA: "Score: 8.2 / 10.0"]      [Badge: "New Personal Best!" #34D399]  |
|   [Action: "Try Again" (#4DB8FF / #05070D)]   [Action: "Next Challenge" Outline] |
+----------------------------------------+-----------------------------------------+
| RUBRIC BREAKDOWN [Card: #0B2559]       | WRITTEN FEEDBACK [Card: #0B2559]        |
| Subject Accuracy    [=====-] 2.3 / 2.5 | + Strengths (#34D399 label / #F2F5FA)   |
| Composition/Layout  [====--] 1.7 / 2.0 | - Missing Details (#9AA4B5 / #F2F5FA)   |
| Style & Medium      [=====-] 1.8 / 2.0 |                                         |
| Lighting & Detail   [===---] 1.3 / 2.0 | IMPROVED PROMPT EXAMPLE [Bg: #05070D]   |
| Constraints/Clarity [====--] 1.1 / 1.5 | [Structured example text #F2F5FA]       |
| (Bars: Fill #4DB8FF, Track #05070D)    | [Copy Improved Prompt (#4DB8FF)]        |
+----------------------------------------+-----------------------------------------+
```

### 5.8 Phase 2 AI Tool Shortcuts Hub — List View (`/shortcuts`)

```text
+==================================================================================+
| TOPBAR [Bg: #05070D]  [LOGO]  Enhancer  Library  Arena  Shortcuts (Active #4DB8FF)|
+----------------------------------------------------------------------------------+
| HUB HEADER [Bg: Gradient #0B2559 -> #05070D]                                     |
| [H1 #F2F5FA: "AI Tool Shortcuts Hub"]  [Note #9AA4B5: "Verified vs Official Docs"]|
| App Tabs (#0B2559, Active #4DB8FF): [All Apps] [ChatGPT] [Claude] [Gemini] [Cursor]..|
| Search [Bg #05070D] + Filters: [Type] [Goal] [Platform: Web/Mac/Win] [Free/Paid] |
+----------------------------------------------------------------------------------+
| SHORTCUT LIST CARDS [Bg: #0B2559, Border: #9AA4B5 35%]                           |
| +------------------------------------------------------------------------------+ |
| | [App: Plain Text #4DB8FF]  Title (#F2F5FA)    [Status: Verified #34D399]     | |
| | Type: Slash Command | Platforms: Web, Desktop | Plan: Free & Paid (#9AA4B5)  | |
| | Summary (#F2F5FA): Concise original description of what the shortcut does.   | |
| | Verified: [Date] | [Source Docs Link #4DB8FF]                                | |
| | [Copy Shortcut (#4DB8FF/#05070D)] [Save Favorite] [View Details ->]          | |
| +------------------------------------------------------------------------------+ |
| +------------------------------------------------------------------------------+ |
| | [App: Plain Text #4DB8FF]  Title (#F2F5FA)    [Status: Needs Review #9AA4B5] | |
| | ...                                                                          | |
| +------------------------------------------------------------------------------+ |
+==================================================================================+
```

### 5.9 Phase 2 AI Tool Shortcuts Hub — Detail View (`/shortcuts/[app]/[slug]`)

```text
+==================================================================================+
| TOPBAR [Bg: #05070D]  [LOGO]  Enhancer  Library  Arena  Shortcuts (Active #4DB8FF)|
+----------------------------------------------------------------------------------+
| BREADCRUMB (#9AA4B5): Shortcuts > [AI App Name] > [Shortcut Title]               |
|                                                                                  |
| +------------------------------------------------------------------------------+ |
| | MAIN DETAIL PANEL [Card: #0B2559, Border: #9AA4B5 35%]                       | |
| | [App: Plain Text #4DB8FF]  [Type Pill]  [Status Badge: Verified #34D399]     | |
| | [H1 #F2F5FA: Shortcut Title]                                                 | |
| | Metadata (#9AA4B5): Goal: ... | Platforms: ... | Plan: Free / Paid           | |
| |                                                                              | |
| | WHAT IT DOES (#F2F5FA heading / #F2F5FA body)                                | |
| | Original plain-English explanation of the outcome and behavior.              | |
| |                                                                              | |
| | HOW TO USE IT (#F2F5FA heading)                                              | |
| | Step-by-step usage guidance (#9AA4B5 / #F2F5FA)                              | |
| | +--------------------------------------------------------------------------+ | |
| | | COPYABLE COMMAND / SNIPPET [Bg: #05070D, Mono #F2F5FA]   [Copy #4DB8FF]  | | |
| | +--------------------------------------------------------------------------+ | |
| |                                                                              | |
| | VERIFICATION & SOURCE [Subpanel: #05070D, Border: #9AA4B5 35%]               | |
| | Last Verified: YYYY-MM-DD | Official Source: [https://... #4DB8FF]           | |
| | Disclaimer (#9AA4B5): Third-party AI feature; verify changes at source.      | |
| |                                                                              | |
| | ACTIONS: [Save to Favorites (#4DB8FF outline)]  [Report Outdated (#9AA4B5)]  | |
| +------------------------------------------------------------------------------+ |
+==================================================================================+
```

---

## 6. Assumptions & Open Questions
- **A-DES-1:** Implemented and future screens should use the shared theme tokens in `src/app/globals.css`; the legacy color callouts in the conceptual wireframes are not current token values.
- **A-DES-2:** Preview cards use generic sample labels and plain-text app names; do not publish unverified shortcut commands as functional examples.
- **Open Question:** Phase 2 access and interaction decisions are tracked in [PRD.md](./PRD.md#12-assumptions--open-questions).

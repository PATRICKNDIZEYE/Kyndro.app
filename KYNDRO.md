# Kyndro — Job Applications on Autopilot

**Domain:** kyndro.app
**Tagline:** Apply to more of the right jobs while you sleep.

---

## What It Does

User uploads resume + LinkedIn URL, sets target roles, location, salary floor, and deal-breakers. Kyndro automatically finds matching jobs, tailors resume + cover letter, submits applications, tracks everything, and sends daily recaps. When employers respond, it generates interview prep briefs.

## Architecture

```
kyndro-api/        → Rust (Axum + SQLx + PostgreSQL + Redis)
kyndro-web/        → Next.js 15 + Tailwind + shadcn/ui
kyndro-extension/  → WXT + TypeScript (Chrome Manifest V3)
```

## Tech Stack

### Backend (Rust)
| Layer | Choice |
|---|---|
| Framework | Axum + Tokio |
| Database | PostgreSQL 16 via SQLx (compile-time checked queries) |
| Queue/Cache | Redis via deadpool-redis |
| Background Jobs | Tokio tasks + Redis-backed job queue |
| WebSocket | Axum built-in (extension communication) |
| AI | Anthropic Claude API via reqwest |
| Auth | JWT via jsonwebtoken crate |
| Payments | Stripe REST API via reqwest |
| Email | Resend REST API |
| Serialization | serde + serde_json |
| Migrations | sqlx-cli |
| PDF Parsing | pdf-extract or lopdf |

### Frontend (TypeScript)
| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS + shadcn/ui |
| Auth | NextAuth.js + JWT from API |
| State | Zustand |
| API Client | fetch + SWR |
| Payments UI | Stripe Checkout + Portal |

### Extension (TypeScript)
| Layer | Choice |
|---|---|
| Build Tool | WXT |
| Manifest | V3 (Chrome + Firefox) |
| Communication | WebSocket to kyndro-api |

## Repos

### kyndro-api (Rust Backend)
- Axum HTTP server + WebSocket server
- PostgreSQL for users, jobs, applications, audit logs
- Redis for job queues, rate limiting, caching
- Anthropic Claude API for resume tailoring, cover letters, match scoring
- Job ingestion workers (LinkedIn, Greenhouse, Lever)
- Candidate profile extraction service
- Match scoring engine (weighted, decomposable — not vague LLM score)
- Resume/cover letter generation engine
- Application orchestration service
- Deduplication engine
- Email sync + status tracking
- Analytics + feedback loop engine
- Stripe billing integration

### kyndro-web (Next.js Frontend)
- Landing page: "Apply to more of the right jobs while you sleep."
- Onboarding flow (resume upload, LinkedIn, preferences)
- Dashboard (applications, statuses, daily recap)
- Free tools pages (Resume Doctor, Cover Letter Draft, Interview Questions)
- Settings (preferences, daily cap, deal-breakers)
- Billing (Stripe checkout)
- Interview Rescue view (company brief, likely questions, talking points)

### kyndro-extension (Browser Extension)
- Authenticated sessions on LinkedIn, Greenhouse, Lever
- Form detection and auto-fill
- Human-paced submission (randomized timing)
- CAPTCHA detection and escalation
- Submission confirmation capture
- Anti-detection measures
- WebSocket communication with kyndro-api

## Revenue

| Tier | Price | Features |
|---|---|---|
| Free | $0 | Resume Doctor, Cover Letter Draft, Interview Questions, 5 tracked jobs |
| Pro | $29/week or $79/mo | 50 auto-apps/day, tracking, daily recap, email sync |
| Max | $49/week or $129/mo | 150/day, Interview Rescue, Recruiter Copilot, Follow-Up Engine, Weekly Insights |

## v1 Scope

- LinkedIn Easy Apply
- Greenhouse ATS
- Lever ATS
- 50 apps/day default cap
- No fabrication, no dupes, no below-floor, no sponsorship mismatch
- Match threshold: 60% fit minimum

## Build Order

| Week | Deliverable |
|---|---|
| 1-2 | API: auth, candidate profiles, job ingestion, match scoring |
| 1-2 | Web: landing page, onboarding, free tools (Resume Doctor) |
| 3-4 | API: resume tailoring, cover letter gen, application orchestration |
| 3-4 | Extension: LinkedIn Easy Apply form filling + submission |
| 5-6 | Extension: Greenhouse + Lever support |
| 5-6 | Web: dashboard, tracking, daily recaps |
| 7-8 | API: Interview Rescue, recruiter reply copilot |
| 7-8 | Web: billing (Stripe), analytics |
| 9-10 | Feedback loop engine, "Why You're Not Hearing Back" |

## Key Metrics

- **Primary:** Interviews per 100 submitted applications
- Submit success rate
- Qualified-job acceptance rate
- Reply rate
- Interview rate
- Median days to first response
- User retention through job-search cycle

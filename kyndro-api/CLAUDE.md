# Kyndro API

Rust backend for Kyndro — AI job application autopilot.

## Stack
- Axum 0.8 + Tokio (async web framework)
- PostgreSQL 16 via SQLx (compile-time checked queries)
- Redis for caching and job queues
- Anthropic Claude API via reqwest (resume tailoring, cover letters, match scoring)
- JWT auth (jsonwebtoken) + Argon2 password hashing
- Stripe REST API for billing
- Resend API for emails

## Commands
```bash
cargo watch -x run           # Dev server on :8000
cargo build --release        # Production build
cargo test                   # Run tests
sqlx migrate run             # Run migrations
sqlx migrate add <name>      # Create new migration
```

## Project Layout
- `src/main.rs` — Entry point, server setup, state
- `src/routes/` — HTTP handlers (auth, onboarding, jobs, applications, tools, billing, ws)
- `src/services/` — Business logic (claude, matcher, profile, tailor, dedupe, recap)
- `src/models/` — SQLx models (user, candidate, job, application, subscription)
- `src/auth/` — JWT, password hashing, auth middleware
- `src/workers/` — Background tasks (crawler, applicator)
- `migrations/` — PostgreSQL migrations

## Key Rules
- Match scoring is decomposable weighted components, not vague LLM percentages
- Resume tailoring reorders/emphasizes — NEVER fabricates
- Application pacing: 30-50/day per platform
- All Claude API calls go through services/claude.rs

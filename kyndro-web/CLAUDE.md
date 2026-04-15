# Kyndro Web

Frontend for Kyndro — AI job application autopilot.

## Stack
- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 + shadcn/ui
- **Auth:** NextAuth.js with JWT from kyndro-api (Rust)
- **Payments:** Stripe Checkout + Customer Portal
- **State:** Zustand
- **Data Fetching:** SWR for server state
- **API:** fetch to kyndro-api (Rust backend)

## Project Structure
```
kyndro-web/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page
│   │   ├── layout.tsx                  # Root layout
│   │   ├── globals.css
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   ├── (app)/
│   │   │   ├── layout.tsx              # App shell (sidebar, nav)
│   │   │   ├── onboarding/page.tsx     # Resume + LinkedIn + preferences
│   │   │   ├── dashboard/page.tsx      # Applications, stats, daily recap
│   │   │   ├── applications/page.tsx   # Full application history
│   │   │   ├── interview/[id]/page.tsx # Interview Rescue brief
│   │   │   ├── settings/page.tsx       # Preferences, caps, deal-breakers
│   │   │   └── billing/page.tsx        # Subscription management
│   │   └── (tools)/
│   │       ├── layout.tsx              # Tools layout (CTA to upgrade)
│   │       ├── resume-doctor/page.tsx  # Free resume improver
│   │       ├── cover-letter/page.tsx   # Free cover letter generator
│   │       └── interview-prep/page.tsx # Free interview question generator
│   ├── components/
│   │   ├── ui/                         # shadcn components
│   │   ├── landing/                    # Hero, features, pricing, CTA
│   │   ├── onboarding/                 # Multi-step onboarding wizard
│   │   ├── dashboard/                  # Stats cards, application feed, recap
│   │   └── tools/                      # Free tool interfaces
│   ├── lib/
│   │   ├── api.ts                      # API client to Rust backend
│   │   ├── auth.ts                     # Auth helpers
│   │   └── utils.ts
│   └── stores/
│       └── user.ts                     # Zustand store
├── public/
│   └── logo.svg
├── tailwind.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Key Pages

### Landing Page (/)
- Hero: "Apply to more of the right jobs while you sleep."
- Sub: "Kyndro finds matching roles, tailors your materials, and submits automatically — no fake credentials, no spam."
- 3-step "How it works"
- Pricing table (Free / Pro / Max)
- Free tools CTA
- Social proof section

### Onboarding (/onboarding)
1. Upload resume PDF
2. Paste LinkedIn URL
3. Select 3-5 target job titles
4. Location + salary floor + deal-breakers
5. Install browser extension
6. Activate autopilot

### Dashboard (/dashboard)
- Today's count + weekly trend
- Response rate chart
- Interview invites (highlighted)
- Daily recap summary
- Pause/resume toggle
- Quick settings

### Free Tools (/resume-doctor, /cover-letter, /interview-prep)
- Standalone pages (SEO optimized)
- No login required
- Each ends with CTA: "Want this done automatically? Activate Kyndro."

## Commands
```bash
npm run dev          # Dev server on :3000
npm run build        # Production build
npm run lint         # ESLint
npm run type-check   # tsc --noEmit
```

## Environment Variables
```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
```

# Kyndro Extension

Chrome/Firefox browser extension for Kyndro — handles actual job application submission.

## Stack
- **Manifest:** V3 (Chrome) + Firefox compatibility
- **Language:** TypeScript
- **Build:** Vite + CRXJS or WXT
- **Communication:** WebSocket to kyndro-api
- **UI:** Popup + side panel (minimal)

## Why an Extension?
Pure backend automation breaks constantly on job sites. The extension:
- Uses the user's real authenticated sessions (LinkedIn, Greenhouse, Lever)
- Fills forms in a real browser context (no headless detection)
- Handles anti-bot friction naturally
- Captures submission confirmations reliably

## Project Structure
```
kyndro-extension/
├── src/
│   ├── manifest.json
│   ├── background/
│   │   ├── index.ts            # Service worker, WebSocket connection
│   │   └── queue.ts            # Application submission queue
│   ├── content/
│   │   ├── linkedin.ts         # LinkedIn Easy Apply form detection + fill
│   │   ├── greenhouse.ts       # Greenhouse ATS form detection + fill
│   │   ├── lever.ts            # Lever ATS form detection + fill
│   │   ├── detector.ts         # Detect which platform we're on
│   │   └── filler.ts           # Generic form filling utilities
│   ├── popup/
│   │   ├── index.html
│   │   ├── popup.ts            # Status display, pause/resume, daily count
│   │   └── popup.css
│   └── utils/
│       ├── pacing.ts           # Randomized timing between actions
│       ├── antidetect.ts       # Human-like behavior simulation
│       └── captcha.ts          # CAPTCHA detection and escalation
├── tests/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── wxt.config.ts
```

## How It Works

1. User logs into LinkedIn/job sites normally in their browser
2. Extension connects to kyndro-api via WebSocket
3. API sends queued application jobs (URL + tailored data)
4. Extension navigates to job page, detects form type
5. Fills form fields with tailored resume data, cover letter, form answers
6. Submits with human-paced timing (randomized delays)
7. Captures confirmation and reports back to API
8. If CAPTCHA or unknown form: pause and alert user

## Platform-Specific Logic

### LinkedIn Easy Apply
- Detect "Easy Apply" button
- Handle multi-step modal forms
- Fill: resume upload, contact info, custom questions
- Handle "Additional Questions" dynamically
- Respect LinkedIn's daily Easy Apply limits

### Greenhouse
- Detect Greenhouse job board pages
- Fill standard fields: name, email, phone, resume, cover letter
- Handle custom questions via AI-generated answers
- Submit and capture confirmation

### Lever
- Similar to Greenhouse
- Different form structure, same approach

## Anti-Detection
- Randomized delays between actions (2-8 seconds)
- Human-like mouse movement simulation
- Randomized scroll patterns
- Never submit faster than a human could
- Daily cap enforcement (30-50 per platform)
- Pause during off-hours (configurable)

## Commands
```bash
npm run dev          # Dev build with hot reload
npm run build        # Production build
npm run test         # Run tests
```

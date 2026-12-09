# Playwright Practice Lab

A W3Schools-style interactive web app for learning **Playwright Test with TypeScript**, built directly from `docs/playwright-learning-app-lesson-plan.md`.

## What's Included (MVP — Stages 1–3)

- **Interactive W3Schools Learning Loop**: Concept (<= 150 words), Common Mistake callout, Worked Example with line-by-line notes, Try It Monaco TypeScript editor beside a live Practice Page preview, automatic hidden checks with specific diagnostics, on-demand Hint & Solution, and Quick Recap.
- **9 Self-Contained, Resettable Practice Pages** (`/practice/*`):
  1. Home / Sandbox Index (`/practice/`)
  2. Login Form (`/practice/login`)
  3. To-Do List (`/practice/todo`)
  4. Shop / Product List (`/practice/shop`)
  5. Registration Form (`/practice/register`)
  6. Delayed / Dynamic Page (`/practice/delayed`)
  7. Frames and Popups (`/practice/frames-popups`)
  8. Download / Upload Page (`/practice/files`)
  9. API-Backed List Page (`/practice/api-list`)
- **Safe Real Playwright Runner**: Executes real `@playwright/test` specs against the hosted practice pages in ephemeral per-run directories with a 30-second timeout, static safety validation, Chromium DNS host lock (localhost only), fresh browser contexts, and automatic practice-state reset before every run.
- **Levels 0–4 Complete (36 Lessons + 5 Level Mastery Quizzes)** plus full roadmap preview for Levels 5–16 and Capstones 1–3.
- **Local Progress & Progressive Reference Panel**: Saves completion checkmarks, `"completed with solution"` flags, quiz scores, resume-where-you-left-off, and reveals cheat-sheet entries as you meet them.

## Running Locally

```bash
npm install
npx playwright install chromium
npm run build:client
npm start
```

Or run in development mode (Vite + Express):

```bash
npm run dev:server
npm run dev:client
```

## Automated MVP Verification

With the server running on port 3001:

```bash
npm run verify:mvp
```

# SKINVERSE

AI-assisted skincare education and routine-tracking prototype. It is not a medical diagnostic tool and does not replace professional care.

## What it includes

- Skin-profile onboarding and a personal dashboard.
- Optional photo- or symptom-based skin analysis, with consent required before submitted photos are processed.
- Product ingredient review from pasted text or a label image.
- Routine planning, progress journaling, an ingredient reference, and educational guides.
- A skincare guidance chat with clear medical-care limitations.

AI-generated suggestions can be inaccurate. Do not rely on them to diagnose or treat a condition; seek a qualified clinician for medical concerns. Photo analysis sends submitted images to the configured Gemini API. The server accepts JPEG, PNG, or WebP images, up to three images per analysis, and rejects image submission without explicit consent.

## Stack

React, TypeScript, Vite, Express, and the Google GenAI SDK. The Express server provides the `/api` endpoints and serves the Vite app in development and the built app in production. Profile and activity state are maintained by the client-side app; this repository does not document a production account or cloud-sync service.

## Run locally

Requires Node.js and npm.

```sh
npm install
```

Copy `.env.example` to `.env` and set `GEMINI_API_KEY` to a Gemini API key for live AI features. Keep `.env` private and never commit real credentials. Without a configured key, AI-backed endpoints return an explicit configuration error; local educational content remains available.

```sh
npm run dev
```

The development server starts through `tsx server.ts` (default port `3000`). Useful checks:

```sh
npm run lint
npm run build
npm run preview
```

`npm run lint` runs the TypeScript no-emit check. `npm run build` creates the Vite production bundle.

## Current limitations

- This is a prototype; no production deployment, user study, or clinical validation is claimed.
- AI output depends on the configured Gemini model/API and must be treated as uncertain educational content.
- No account system or server-side user-data persistence is described in the current app.

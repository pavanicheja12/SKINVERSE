# SKINVERSE

**An AI-assisted skincare education and routine-tracking prototype.**

![React](https://img.shields.io/badge/React-191919?style=flat-square&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-191919?style=flat-square&logo=express&logoColor=white)

> SKINVERSE is an educational prototype, not a medical diagnostic tool. AI-generated suggestions require human judgment and do not replace qualified professional care.

## PROJECT OVERVIEW

SKINVERSE explores a skincare-learning experience around skin profiles, ingredient review, routine planning, progress tracking, education, and optional AI-assisted guidance.

**Status:** Prototype
**Primary direction:** Product design, AI-assisted UX, frontend development

## DESIGN / PRODUCT THINKING

The product is designed around consent and clarity:

- Skin onboarding establishes a personal context.
- Ingredient review helps users understand pasted or photographed labels.
- Routine planning separates recommendations from medical conclusions.
- Progress tracking creates a visible record of user observations.
- Educational guidance explicitly avoids diagnosis and treatment claims.

Photo submissions require explicit consent. The server supports JPEG, PNG, and WebP image analysis with a configured limit of three images.

## FEATURES

### Implemented

- Skin-profile onboarding and dashboard.
- Optional photo- or symptom-based skin analysis.
- Pasted-text or label-image ingredient review.
- Routine builder and progress journal.
- Ingredient reference and education library.
- Skincare guidance chat with medical-care limitations.

### Requires configuration

- Live AI features require `GEMINI_API_KEY`.
- Without a key, AI-backed endpoints return an explicit configuration error.

## TECHNOLOGY

| Area | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Express, TypeScript execution via `tsx` |
| AI | Google GenAI SDK |
| Persistence | Client-side app state |

The Express server provides `/api` endpoints and serves Vite in development and the built application in production.

## ARCHITECTURE

```mermaid
sequenceDiagram
  participant U as User
  participant V as React Interface
  participant E as Express API
  participant G as Google GenAI
  U->>V: Submit consented text or image
  V->>E: Send request
  E->>G: Request AI analysis
  G-->>E: Generated result
  E-->>V: Educational response
  V-->>U: Show result with limitations
```

## INSTALLATION

```sh
npm install
cp .env.example .env
npm run dev
```

Set `GEMINI_API_KEY` in `.env`. Never commit real credentials.

Validation:

```sh
npm run lint
npm run build
npm run preview
```

## PROJECT STATUS

**Prototype**

There is no claimed clinical validation, production deployment, account system, or server-side user-data persistence in this repository.

## LEARNINGS AND FUTURE IMPROVEMENTS

- Make uncertainty and consent visible in AI-assisted flows.
- Separate educational content from personalized interpretation.
- Add safer validation and testing for image and text outputs.
- Add clearly scoped account and privacy decisions before any production use.

## CREDITS AND LICENSE

Uses the Google GenAI SDK and the React/Vite/Express ecosystem. No repository license is currently present. Third-party assets and dependencies retain their original licenses.

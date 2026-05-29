# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

ON1ON.Live is an AI-powered SaaS platform for Las Vegas food truck revenue optimization. It's a React 18 + TypeScript SPA built with Vite, styled with Tailwind CSS. The backend uses Supabase (PostgreSQL, Auth, Edge Functions) with Stripe for payments.

### Architecture

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router v7
- **Backend**: Supabase Edge Functions (Deno runtime)
- **AI**: Google Gemini Flash (primary) + OpenAI (fallback) via Edge Functions
- **Payments**: Stripe (Live Mode)
- **Maps**: React Leaflet
- **Charts**: Recharts

### Pages (17 total)

Routes use PascalCase. See `src/lib/routes.ts` for the full list. Key routes:

| Route | Page | Auth |
|-------|------|------|
| `/` | Landing | Public |
| `/FreeScan` | Free Revenue Scan | Public |
| `/Pricing` | Pricing Plans | Public |
| `/Dashboard` | Main Dashboard | Login |
| `/BusinessAnalytics` | Analytics (Pro+) | Login |
| `/LocationAI` | Location Intelligence | Login (Starter+) |
| `/MenuAnalyzer` | Menu Analysis | Login (Starter+) |
| `/PermitPrediction` | Permit Predictor | Public |
| `/EventCalendar` | Vegas Events | Login |
| `/DefaultPredictor` | Default Risk | Public |
| `/PredictionDashboard` | AI Accuracy | Login |
| `/AdminAnalytics` | Admin Only | Admin |
| `/PricingAI` | Pricing Intelligence | Login (Starter+) |
| `/TrackResults` | Outcome Tracking | Login |
| `/ReportResults` | Scan Reports | Login |
| `/Checkout` | Stripe Checkout | Public |
| `/Home` | Alt Home Page | Public |

### Running services

- **Dev server**: `npm run dev` starts Vite at `http://localhost:5173/`
- Requires `.env` file (copy from `.env.template`). Without real keys, public pages still render.

### Available npm scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript type checking |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright E2E tests |

### Non-obvious caveats

- The `.nvmrc` specifies Node 20.19.0, but the codebase works with Node 22.x (README says "Node.js 18+").
- ESLint has pre-existing errors in test/diagnostic files under `src/__tests__/`.
- Some Vitest unit tests fail out of the box due to schema/validation mismatches in existing test code.
- For local dev without real API keys, `cp .env.template .env` is sufficient to start the dev server.
- New pages are in `src/pages/*Page.tsx`; entity types in `src/types/entities.ts`; API layer in `src/lib/api.ts`.
- Subscription plan configs are in `src/lib/plans.ts` (4 tiers: Starter $47, Pro $147, Enterprise $397, Autopilot $697).

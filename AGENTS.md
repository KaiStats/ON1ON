# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

ON1ON.Live is a React 18 + TypeScript SPA built with Vite, styled with Tailwind CSS. The backend is entirely hosted on Supabase (PostgreSQL, Auth, Edge Functions) with Stripe for payments. There is no local database or Docker needed for frontend development.

### Running services

- **Dev server**: `npm run dev` starts Vite at `http://localhost:5173/`
- The app requires a `.env` file copied from `.env.template`. Without real Supabase/Stripe keys, the frontend still loads and renders public pages (landing, pricing, signup). Auth and data features require valid `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_STRIPE_PUBLISHABLE_KEY`.

### Available npm scripts (see `package.json` for full list)

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint (pre-existing warnings/errors in repo) |
| `npm run typecheck` | TypeScript type checking via `tsc --noEmit` |
| `npm run test` | Vitest unit tests (`src/**/*.test.{ts,tsx}`) |
| `npm run test:e2e` | Playwright E2E tests (requires `npx playwright install` first) |

### Non-obvious caveats

- The `.nvmrc` specifies Node 20.19.0, but the codebase works fine with Node 22.x (README says "Node.js 18+").
- ESLint (`npm run lint`) exits with errors due to pre-existing issues in test/diagnostic files under `src/__tests__/`. These are not caused by environment setup.
- Some Vitest unit tests fail out of the box (67 of 138 as of this writing) due to schema/validation mismatches in the existing test code, not environment issues.
- The `.env.template` includes placeholder values. For local dev without real keys, just `cp .env.template .env` is sufficient to start the dev server and view public pages.
- Playwright E2E tests require browser installation: `npx playwright install --with-deps chromium`.

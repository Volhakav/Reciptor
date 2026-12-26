# Reciptor

Reciptor is a full-stack recipe assistant. You tell it what you have in your pantry, and it
generates complete recipes (ingredients, steps, macros, times, tags and a dish photo) using an
LLM, with a deterministic offline fallback so the app always returns three distinct recipes.

The repository is a pnpm monorepo:

```
apps/
  frontend/   React + TypeScript + Vite single-page app
  backend/    NestJS + Prisma + PostgreSQL REST API
```

## Tech Stack

| Layer    | Technology                                                    |
| -------- | ------------------------------------------------------------- |
| Frontend | React 19, React Router, TypeScript, Vite, Tailwind CSS, Axios |
| Backend  | NestJS 11, Prisma ORM, PostgreSQL                             |
| Auth     | JWT (`passport-jwt`) + bcrypt                                 |
| AI       | Groq (`openai/gpt-oss-120b`) → Google Gemini → local fallback |
| Images   | Pexels → Unsplash → TheMealDB → generated SVG                 |
| Tooling  | ESLint, Prettier, Husky, lint-staged                          |
| Testing  | Vitest, Testing Library, Supertest, Playwright                |

## How It Works

1. **Authentication** – the user registers and logs in; the API sets the JWT in an `HttpOnly`
   cookie (7 days) that the browser sends automatically, so scripts can never read it. The frontend
   keeps only the user profile in `localStorage`. Signing out calls `POST /auth/logout`, which
   clears the cookie; a `401` response clears the local session and redirects to `/login`.
2. **Pantry** – the user maintains a list of products (with amounts/units). Products can have
   aliases, so "scallion" and "spring onion" are treated as the same ingredient.
3. **Generator** – the user picks ingredients and optional filters (category, cuisine, diet, max
   time, servings). Each user can generate up to **10 times per day** (`DAILY_GENERATION_LIMIT`);
   runs that used only the offline generator do not count. The backend enriches the request with the user's saved preferences and sends it
   to Groq first, then Gemini. Every AI recipe is validated, checked against excluded
   ingredients/allergens, deduplicated and topped up with offline recipes until there are three.
4. **Matching** – one shared implementation (`apps/shared`, used by both the API and the frontend) decides whether
   an ingredient is already owned. It is used by the generator, favorites, history and detail pages,
   so the pantry score and the "buy/have" badges always agree.
5. **Preferences** – diet, allergens, excluded ingredients and preferred cuisines act as defaults
   for new generations. Request values always win over saved preferences; allergens are always
   enforced.
6. **Shopping list** – missing ingredients can be added to a persistent shopping list. Duplicate
   rows are merged, items can be checked off, cleared or moved into the pantry.
7. **Favorites / history / categories** – generated recipes are stored in PostgreSQL. Users can
   browse them by category, favorites or generation history, and open a detail page with scaling
   servings. Both lists are paginated, and their filters (category, tags, difficulty, time, pantry
   match) and sorting run on the server across the whole collection. A recipe can be removed from
   favorites at any time; it stays in the history.

## Quick Start

Prerequisites: **Node.js**, **pnpm**, **PostgreSQL** (local or Docker).

```bash
# 1. Install dependencies
pnpm install

# 2. Start PostgreSQL (Docker) – optional if you run Postgres locally
pnpm db:up

# 3. Create the backend env file (see apps/backend/README.md)
#    apps/backend/.env with DATABASE_URL, JWT_SECRET and optional AI keys.

# 4. Apply migrations and generate the Prisma client
pnpm --filter backend exec prisma generate
pnpm --filter backend exec prisma migrate dev

# 5. Run both apps
pnpm dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Common Commands

| Command                        | What it does                        |
| ------------------------------ | ----------------------------------- |
| `pnpm dev`                     | Run frontend and backend together   |
| `pnpm dev:frontend`            | Run only the frontend               |
| `pnpm dev:backend`             | Run only the backend                |
| `pnpm --filter frontend lint`  | Lint the frontend                   |
| `pnpm --filter backend lint`   | Lint the backend                    |
| `pnpm --filter frontend build` | Type-check and build the frontend   |
| `pnpm --filter backend build`  | Compile the backend                 |
| `pnpm db:migrate`              | Create/apply a Prisma migration     |
| `pnpm db:studio`               | Open Prisma Studio                  |
| `pnpm format`                  | Format the whole repo with Prettier |

A fuller command reference lives in [`COMMANDS.md`](./COMMANDS.md).

## Testing

| Layer                  | Where                                                            | Needs                     |
| ---------------------- | ---------------------------------------------------------------- | ------------------------- |
| Unit – shared logic    | `apps/shared/test` (ingredient matching, pantry, exclusions)     | nothing                   |
| Unit – backend         | `apps/backend/test/unit` (filters, sorting, DTOs, daily limit)   | nothing                   |
| Unit – frontend        | `apps/frontend/src/**/*.test.ts(x)` (servings, tags, components) | nothing                   |
| Integration (API + AI) | `apps/backend/test/integration` (real app and database)          | PostgreSQL (`pnpm db:up`) |
| End-to-end (browser)   | `apps/e2e` (Playwright, main user journey)                       | PostgreSQL + Chromium     |
| Usability (SUS survey) | `docs/usability`                                                 | 5–8 volunteers            |

### Run the tests

```bash
pnpm install
pnpm db:up                  # PostgreSQL in Docker - needed for integration and e2e
pnpm test:e2e:install       # one time: downloads Chromium for Playwright

pnpm test:unit              # fast (~5 s): shared + backend + frontend unit tests + SUS script
pnpm test:integration       # backend API against a real database, AI/photos mocked (~20 s)
pnpm test:e2e               # browser test of the main scenario (~30 s, starts all servers itself)
pnpm test                   # everything above, in order

# Single package / watch mode
pnpm --filter backend exec vitest                   # backend unit tests, watch mode
pnpm --filter frontend exec vitest                  # frontend tests, watch mode
pnpm --filter e2e test:headed                       # watch the browser run
pnpm --filter e2e report                            # open the last Playwright HTML report
```

What the suites do:

- **Unit tests** use no database and no network. They cover ingredient matching (`egg` vs
  `eggplant`, plurals, aliases, allergen groups), servings scaling, tag/category filtering and
  sorting, DTO validation, the rate limiter and the daily generation limit.
- **Integration tests** boot the real NestJS app (same validation, cookies and guards as
  production) against PostgreSQL and replace `fetch`, so Groq/Gemini and photo services are
  simulated: a successful answer, HTTP errors, network failure, fewer than three recipes,
  excluded ingredients and allergens. They also check that users cannot see each other's data.
- **End-to-end tests** start a fake AI server, the backend and the frontend, then drive Chromium
  through: register -> sign in -> generate -> save -> remove -> history -> sign out, plus access
  control, history/saved pagination (every page opens at the top) and the daily limit message.
- **Usability** – see `docs/usability/test-plan.md` (tasks and protocol),
  `docs/usability/sus-questionnaire.md` (the questionnaire) and score the answers with
  `pnpm test:sus:score docs/usability/responses.csv`.

The integration suite uses the PostgreSQL schema `reciptor_test` and e2e uses `reciptor_e2e`
inside the same database, so your development data (`public`) is never touched. To use another
server set `TEST_DATABASE_URL` / `E2E_DATABASE_URL`. If PostgreSQL is not running the integration
setup fails with a message saying so.

Test-only environment variables (all have production-safe defaults):

| Variable                 | Default                 | Purpose                                   |
| ------------------------ | ----------------------- | ----------------------------------------- |
| `DAILY_GENERATION_LIMIT` | `10`                    | AI generations per user per day           |
| `AUTH_RATE_LIMIT_MAX`    | `5`                     | login/register requests per minute per IP |
| `GROQ_API_URL`           | Groq chat endpoint      | point the app at a fake AI server         |
| `MEALDB_API_URL`         | TheMealDB endpoint      | point photo lookups at a fake server      |
| `VITE_API_URL`           | `http://localhost:3001` | API address used by the frontend          |

## Further Reading

- [`apps/frontend/README.md`](./apps/frontend/README.md) – pages, routing, state and matching.
- [`apps/backend/README.md`](./apps/backend/README.md) – API endpoints, generation flow, data model.

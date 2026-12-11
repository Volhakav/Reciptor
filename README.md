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

## How It Works

1. **Authentication** – the user registers and logs in; the API returns a JWT that the frontend
   stores in `localStorage` and attaches to every request. A `401` response clears the session and
   redirects to `/login`.
2. **Pantry** – the user maintains a list of products (with amounts/units). Products can have
   aliases, so "scallion" and "spring onion" are treated as the same ingredient.
3. **Generator** – the user picks ingredients and optional filters (category, cuisine, diet, max
   time, servings). The backend enriches the request with the user's saved preferences and sends it
   to Groq first, then Gemini. Every AI recipe is validated, checked against excluded
   ingredients/allergens, deduplicated and topped up with offline recipes until there are three.
4. **Matching** – one shared implementation (`apps/frontend/src/lib/matchScore.ts`) decides whether
   an ingredient is already owned. It is used by the generator, favorites, history and detail pages,
   so the pantry score and the "buy/have" badges always agree.
5. **Preferences** – diet, allergens, excluded ingredients and preferred cuisines act as defaults
   for new generations. Request values always win over saved preferences; allergens are always
   enforced.
6. **Shopping list** – missing ingredients can be added to a persistent shopping list. Duplicate
   rows are merged, items can be checked off, cleared or moved into the pantry.
7. **Favorites / history / categories** – generated recipes are stored in PostgreSQL. Users can
   browse them by category, favorites or generation history, and open a detail page with scaling
   servings.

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

## Further Reading

- [`apps/frontend/README.md`](./apps/frontend/README.md) – pages, routing, state and matching.
- [`apps/backend/README.md`](./apps/backend/README.md) – API endpoints, generation flow, data model.

# Reciptor Backend

NestJS REST API for Reciptor, backed by PostgreSQL through Prisma. It handles authentication,
recipe generation (Groq → Gemini → offline fallback), pantry items, preferences, shopping lists and
favorites/history.

## Tech Stack

- **Framework:** NestJS 11 (TypeScript)
- **ORM:** Prisma + PostgreSQL
- **Authentication:** JWT in an `HttpOnly` cookie (`passport-jwt`, Bearer header accepted too) + bcrypt
- **AI:** Groq (`openai/gpt-oss-120b`), Google Gemini
- **Images:** Pexels, Unsplash, TheMealDB, generated SVG fallback

## Getting Started

### Prerequisites

- Node.js
- pnpm
- PostgreSQL (local service or Docker)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start the database

```bash
pnpm db:up
```

This starts the PostgreSQL container from `docker-compose.yml`. If you use a local PostgreSQL
instance, skip this and point `DATABASE_URL` at it.

### 3. Configure the environment

Create `apps/backend/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres_password@localhost:5432/mydb?schema=public"
JWT_SECRET="change-me"
PORT=3001

# At least one of the two AI keys is required to start the server
GEMINI_API_KEY=
GROQ_API_KEY=

# Optional – without them the service uses TheMealDB or a generated SVG
PEXELS_API_KEY=
UNSPLASH_API_KEY=

# Optional tuning
DAILY_GENERATION_LIMIT=10   # AI generations per user per day
FRONTEND_URL=http://localhost:5173   # allowed CORS origin
```

`GEMINI_API_KEY` / `GROQ_API_KEY` enable AI generation (the server refuses to start with neither).
If the providers are down at runtime, the offline generator still returns three recipes.
`PEXELS_API_KEY` / `UNSPLASH_API_KEY` enable higher-quality photo search.

### Tests

```bash
pnpm --filter backend test:unit          # no database needed
pnpm --filter backend test:integration   # needs PostgreSQL (pnpm db:up); uses schema "reciptor_test"
```

### 4. Set up the database

```bash
pnpm --filter backend exec prisma generate
pnpm --filter backend exec prisma migrate dev
```

> Run `prisma generate` after every `schema.prisma` change; otherwise TypeScript cannot see the
> generated model types.

### 5. Run the server

```bash
pnpm --filter backend dev
```

The API listens on **http://localhost:3001** (or `PORT` from `.env`).

## Project Structure

```
src/
  auth/          # Register, login, JWT strategy/guard, change password
    types/       # AuthenticatedRequest (Request + user)
  gemini/        # AI providers, validation, exclusions, images, offline fallback
  recipes/       # Generation endpoints, favorites/history, recipe types
  products/      # Product catalog + search/create
  pantry/        # User pantry CRUD
  preferences/   # Per-user diet/allergen/cuisine preferences
  shopping-list/ # Persistent shopping list CRUD + move-to-pantry
  prisma/        # Prisma client/module
  app.module.ts
  main.ts
```

## API Overview

All user-specific routes require `Authorization: Bearer <token>`.

| Method | Path                                      | Description                             |
| ------ | ----------------------------------------- | --------------------------------------- |
| POST   | `/auth/register`                          | Create an account, returns user + token |
| POST   | `/auth/login`                             | Log in, returns user + token            |
| POST   | `/auth/check-availability`                | Check whether an email/phone is free    |
| POST   | `/auth/change-password`                   | Change password (auth)                  |
| POST   | `/recipes/generate`                       | Generate 3 recipes (auth)               |
| GET    | `/recipes/history?page=&limit=`           | Paginated generated recipes (auth)      |
| GET    | `/recipes/favorites?page=&limit=`         | Paginated saved recipes (auth)          |
| GET    | `/recipes/:id`                            | Recipe details (auth)                   |
| POST   | `/recipes/:id/save`                       | Save a recipe to favorites (auth)       |
| GET    | `/pantry`                                 | List pantry items (auth)                |
| POST   | `/pantry`                                 | Add/update a pantry item (auth)         |
| PATCH  | `/pantry/:id`                             | Update amount/unit/notes (auth)         |
| DELETE | `/pantry/:id`                             | Remove a pantry item (auth)             |
| GET    | `/products?q=&limit=`                     | Search products                         |
| POST   | `/products`                               | Create a custom product (auth)          |
| GET    | `/preferences`                            | Get or create preferences (auth)        |
| PUT    | `/preferences`                            | Update preferences (auth)               |
| DELETE | `/preferences`                            | Delete preferences (auth)               |
| GET    | `/shopping-list`                          | Get the merged shopping list (auth)     |
| POST   | `/shopping-list/items`                    | Add an item (auth)                      |
| PATCH  | `/shopping-list/items/:id`                | Update an item (auth)                   |
| PATCH  | `/shopping-list/items/:id/toggle`         | Toggle checked state (auth)             |
| DELETE | `/shopping-list/items/:id`                | Remove an item (auth)                   |
| DELETE | `/shopping-list`                          | Clear the list (auth)                   |
| POST   | `/shopping-list/items/:id/move-to-pantry` | Move an item into the pantry (auth)     |

## Recipe Generation Flow

`POST /recipes/generate` receives a `GenerateRecipeDto` (`ingredients`, `dietType`, optional
`category`, `cuisine`, `maxTimeMinutes`, `servings`, `excludeIngredients`).

1. **Apply preferences** (`RecipesService.generate`). When a user is authenticated:
   - a saved `dietType` is used only if the request did not send one;
   - saved `excludedIngredients` are added only if the request did not send its own list;
   - allergens are always appended (mapped to ingredient groups such as `dairy`, `gluten`, `nuts`);
   - the first preferred cuisine is used only when the request has no cuisine.
2. **Call the AI chain** (`GeminiService.generateRecipe`):
   - excluded ingredients are removed from the "available" input before prompting;
   - Groq is tried first (with retries and backoff for rate limits);
   - Gemini is used if Groq fails or is not configured;
   - responses are normalized and each recipe is validated (title, ingredients, ≥2 instructions,
     calories, prep time, tags, category, cuisine, difficulty, times, servings).
3. **Enforce exclusions** (`sanitizeRecipes`): any recipe whose title, steps or ingredients mention
   an excluded term is dropped; ingredient rows matching an exclusion are removed.
4. **Guarantee three recipes**: if fewer than three survive, deterministic offline recipes are
   appended, then the list is capped at three and de-duplicated by title.
5. **Attach extras**: each recipe gets a photo (`data:` URL) and `inPantry` flags on ingredients.
6. **Persist**: recipes are written to PostgreSQL and returned.

### Validation rules

Recipes must have a non-empty title, at least one ingredient, at least two instruction steps,
positive calories and prep time, a known category/cuisine/difficulty, normalized `tags`, and a
positive `servings`. Invalid recipes are rejected; the generator retries and ultimately falls back.

### Exclusions and allergens

Exclusions are matched token-by-token (`textMentionsAny` / `containsTokens`), with alias/group
support, so "dairy" excludes milk, cheese, butter, cream and yogurt, while "egg" does not match
"eggplant". Group aliases live in `gemini.service.ts`; allergen → group mapping lives in
`recipes.service.ts`.

### Offline fallback

`buildFallbackRecipes` produces three distinct dishes (Power Bowl, Skillet, Fresh Salad) from the
available ingredients, with deterministic amounts/units, time clamping to `maxTimeMinutes`, macro
values based on the diet type and tags. It never calls the network, so generation always succeeds.

### Images

`buildDishImage` races the photo lookup against an 8-second timeout. The lookup tries Pexels,
Unsplash, then TheMealDB (title and ingredient searches, best-match scoring). If nothing matches or
the network is unavailable, `buildLocalIllustration` returns a self-contained SVG `data:` URL.

## Matching Rules

The backend uses the same token rules as the frontend (`gemini.service.ts`):

- names are lower-cased, punctuation removed, filler words dropped, plurals singularised;
- aliases unify names (`scallion` → `green onion`, `aubergine` → `eggplant`, …);
- matching is token-subset based, so "chicken" matches "chicken breast" but "egg" does not match
  "eggplant";
- staples (salt, pepper, water, oil, butter, sugar, flour…) are assumed owned; single-word staples
  require an exact match;
- pantry inputs are tagged with `inPantry` on every ingredient.

## Preferences

Stored in `UserPreferences`: `dietType`, `allergens[]`, `excludedIngredients[]`,
`cuisinePreferences[]`. Preferences are defaults, not overrides: values sent with a generation
request win. Allergens are the exception — they are always enforced.

## Shopping List

`GET /shopping-list` merges rows with the same `productName` + `unit`, summing amounts and OR-ing
the checked flag. Adding an item merges into an existing unchecked row for the same product/unit
instead of duplicating. `move-to-pantry` creates/updates the pantry item and removes the list row.

## Data Model

Prisma models: `User`, `Product`, `PantryItem`, `Recipe`, `SavedRecipe`, `UserPreferences`,
`ShoppingList`, `ShoppingListItem`. Recipes store `ingredients`, `instructions`, `tags` and
`unusedIngredients` as JSON columns; everything else is typed columns (times, servings, macros,
category, cuisine, difficulty, source). See `prisma/schema.prisma` for the full definition.

## Scripts

| Script                             | Description                     |
| ---------------------------------- | ------------------------------- |
| `pnpm --filter backend dev`        | Compile and start in watch mode |
| `pnpm --filter backend start:dev`  | NestJS watch mode               |
| `pnpm --filter backend build`      | Compile TypeScript to `dist/`   |
| `pnpm --filter backend start:prod` | Run the production build        |
| `pnpm --filter backend lint`       | Run ESLint (no auto-fix)        |
| `pnpm --filter backend format`     | Format with Prettier            |

## Prisma Commands

```bash
# Generate the client after schema changes
pnpm --filter backend exec prisma generate

# Create and apply a migration
pnpm --filter backend exec prisma migrate dev --name <name>

# Open Prisma Studio
pnpm --filter backend exec prisma studio

# Reset the database
pnpm --filter backend exec prisma migrate reset
```

## Linting

ESLint is configured in `eslint.config.mjs` with `@eslint/js`, `typescript-eslint` and Node globals.
`@typescript-eslint/no-explicit-any` is an error, so loosely typed values must be given real
interfaces (see `src/recipes/recipe.types.ts` and `src/auth/types/authenticated-request.ts`).

## Docker

The database is defined in the root `docker-compose.yml`:

```bash
docker-compose up -d   # start PostgreSQL
docker-compose down    # stop PostgreSQL
```

## Learn More

- [NestJS Documentation](https://docs.nestjs.com)
- [Prisma Documentation](https://www.prisma.io/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

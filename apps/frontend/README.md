# Reciptor Frontend

The Reciptor web client: a React 19 + TypeScript + Vite single-page app that talks to the NestJS
API. It covers registration/login, recipe generation, the pantry, preferences, the shopping list,
favorites, history and a category browser.

## Tech Stack

- **React 19** with React Router
- **TypeScript** (strict app build via `tsc -b`)
- **Vite** for dev server and production build
- **Tailwind CSS** for styling
- **Axios** for HTTP, with a shared client in `src/api/client.ts`
- **lucide-react** icons

## Getting Started

```bash
# from the repository root
pnpm install
pnpm dev:frontend
```

The app runs on http://localhost:5173 and expects the API on http://localhost:3001.

Other commands:

```bash
pnpm --filter frontend lint    # ESLint
pnpm --filter frontend build   # tsc -b + vite build
pnpm --filter frontend preview # serve the production build
```

## Project Structure

```
src/
  api/client.ts          Axios instance (cookies, `VITE_API_URL`) + 401 auto-logout
  components/
    ui/                  Button, Field, PageHeader, ErrorBanner and other atoms
    recipes/             Shared recipe card, step list, pagination, tag chips
    generator/           Generator form, result card, selector and shopping modal
    history/             History filters, empty state and page types
    favorites/           Favorites filters, empty state and page types
    pantry/              Pantry search, add modal, list and row
    preferences/         Diet, allergen, exclusion and cuisine sections
    recipe-detail/       Recipe cover, macros, servings, ingredients and steps
    shopping-list/       Shopping list header, form, rows and empty state
    category-browse/     Category card and empty state
    register/            Multi-step registration fields
  context/
    AuthContext.tsx      AuthProvider component (user state + login/logout)
    auth-context.ts      AuthContext + useAuth hook (kept separate for fast refresh)
  lib/
    errors.ts            getErrorMessage(error: unknown, fallback)
    matchScore.ts        Shared ingredient/pantry matching + exclusion checks
    recipeOptions.ts     Single source of truth for categories, diets, cuisines,
                         allergens, difficulty and sort options
    recipeTypes.ts       Recipe/tag shapes + recipeTagList helper
    units.ts             Shared measurement units for pantry and shopping forms
  pages/                 Thin route composition; sections live in components/
  App.tsx                Router, public/protected routes
```

## Routes

| Route               | Page                 | Access    |
| ------------------- | -------------------- | --------- |
| `/login`            | Login                | public    |
| `/register`         | Multi-step register  | public    |
| `/register/success` | Registration success | public    |
| `/`                 | Recipe generator     | protected |
| `/favorites`        | Saved recipes        | protected |
| `/recipes/:id`      | Recipe detail        | protected |
| `/history`          | Generated recipes    | protected |
| `/pantry`           | Pantry management    | protected |
| `/preferences`      | Diet/allergen prefs  | protected |
| `/shopping-list`    | Shopping list        | protected |
| `/categories`       | Browse by category   | protected |
| `/change-password`  | Change password      | protected |

`ProtectedRoute` redirects unauthenticated users to `/login`. Authenticated users visiting the auth
pages are redirected to the generator.

## How the Main Flows Work

### Authentication

`AuthProvider` initialises `user` (the profile only) from `localStorage`, exposes `login`, `logout`
and `isAuthenticated`, and `useAuth()` reads the context. The JWT itself lives in an `HttpOnly`
cookie set by the API; the Axios client sends it with `withCredentials`. `logout()` calls
`POST /auth/logout` so the server clears the cookie. A `401` response removes the stored profile
and redirects to `/login`.

### Tests

```bash
pnpm --filter frontend test      # Vitest + Testing Library (jsdom), no backend needed
```

### Recipe Generator (`/`)

- Ingredient chips plus optional filters: category, cuisine, diet, max time and servings.
- On mount, saved preferences are loaded and pre-filled; the form's own values still win.
- "Use my pantry" appends pantry product names to the ingredient list.
- Results show macros, total time, tags, pantry match score and per-ingredient **have/buy** badges.
- Missing ingredients can be sent to the shopping list; recipes can be saved to favorites.
- When a recipe is generated, the form values (category, cuisine, diet, time) are sent with the
  request and override saved preferences.

### Pantry (`/pantry`)

Products can be searched, added with amount/unit, edited and deleted. Custom products are created
on the fly. Pantry entries feed every match score in the app.

### Preferences (`/preferences`)

Diet, allergens, excluded ingredients and cuisine preferences are stored per user. They are used as
defaults by the generator: allergens are always enforced, excluded ingredients are appended to the
request, and a preferred cuisine/diet is used only when the request does not specify one. A "Saved"
confirmation stays visible until the user edits something or reloads.

### Shopping List (`/shopping-list`)

Items are persisted per user. Duplicate product/unit rows are merged, items can be toggled, cleared,
or moved to the pantry (which removes them from the list).

### Favorites / History / Categories

All three read stored recipes from the API, show the same pantry match score and support the same
tag filters. The category browser groups favorites into the categories defined in
`recipeOptions.ts` (breakfast, lunch, dinner, appetizer, soup, salad, mains, pasta, side, sauce,
bread, dessert, drink, kids, preserves, snack).

### Ingredient Matching (`lib/matchScore.ts`)

This is the single implementation used everywhere:

- Names are lower-cased, punctuation is removed, filler words ("fresh", "chopped", units…) are
  dropped and simple plurals are singularised.
- Aliases (`scallion` → `green onion`, `aubergine` → `eggplant`, …) unify naming.
- Matching is token-based, so "egg" does not match "eggplant", while "chicken" matches
  "chicken breast".
- Staples (salt, pepper, water, oil, butter, sugar, flour…) are assumed to be on hand. Single-word
  staples must match exactly, so "pepper" does not swallow "bell pepper".
- `isExcluded` expands allergen groups (dairy, gluten, nuts, egg, fish, shellfish, soy, sesame) so
  the UI can flag excluded ingredients consistently.

## Shared Options (`lib/recipeOptions.ts`)

Category, diet, cuisine, allergen, difficulty and sort options live in one file. Every page imports
from it, so labels, values and ordering are identical across the generator, preferences, history,
favorites and categories. Add a new option there rather than duplicating lists in a page.

## Linting

ESLint is configured in `eslint.config.js` with `@eslint/js`, `typescript-eslint`, the React Hooks
rules and the React Refresh plugin. Type assertions to `any` are disallowed; errors from the API are
typed as `unknown` and converted with `getErrorMessage` from `lib/errors.ts`.

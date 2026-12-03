# Reciptor Backend

This is a [NestJS](https://nestjs.com) backend API with [Prisma ORM](https://www.prisma.io) and [PostgreSQL](https://www.postgresql.org), containerized with Docker.

## Tech Stack

- **Framework:** NestJS (TypeScript)
- **ORM:** Prisma with PostgreSQL
- **Authentication:** JWT (passport-jwt) + bcrypt
- **AI:** Google Gemini, Groq
- **Images:** Unsplash API

## Project Structure

```
src/
  auth/          # Authentication (register, login, JWT)
  gemini/        # Google Gemini AI integration
  recipes/       # Recipe generation and management
  products/      # Product catalog
  pantry/        # User pantry items
  prisma/        # Prisma client and module
  app.controller.ts
  app.module.ts
  app.service.ts
  main.ts
```

## Getting Started

### Prerequisites

- Node.js
- pnpm
- Docker (for PostgreSQL)

### 1. Install dependencies

```bash
pnpm install
```

### 2. Start the database

```bash
pnpm db:up
```

This starts a PostgreSQL 16 container on port `5433`.

### 3. Set up the database

```bash
pnpm --filter backend exec prisma generate
pnpm --filter backend exec prisma migrate dev --name init
```

### 4. Configure environment

Adjust `.env` if needed:

```
DATABASE_URL="postgresql://postgres:postgres_password@localhost:5432/mydb?schema=public"
GEMINI_API_KEY=...
GROQ_API_KEY=...
UNSPLASH_API_KEY=...
JWT_SECRET=...
PORT=3001
```

### 5. Run the development server

```bash
pnpm --filter backend dev
```

The API runs on **http://localhost:3001**.

## Available Scripts

| Script                             | Description                                           |
| ---------------------------------- | ----------------------------------------------------- |
| `pnpm --filter backend dev`        | Start in watch mode (TypeScript compile + Nest watch) |
| `pnpm --filter backend start:dev`  | NestJS watch mode                                     |
| `pnpm --filter backend build`      | Compile TypeScript to `dist/`                         |
| `pnpm --filter backend start:prod` | Run production build                                  |
| `pnpm --filter backend lint`       | ESLint with auto-fix                                  |
| `pnpm --filter backend format`     | Prettier format                                       |

## Prisma Commands

```bash
# Generate Prisma Client
pnpm --filter backend exec prisma generate

# Create and apply migration
pnpm --filter backend exec prisma migrate dev --name <name>

# Open Prisma Studio (GUI at http://localhost:5555)
pnpm --filter backend exec prisma studio

# Reset database
pnpm --filter backend exec prisma migrate reset
```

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

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, devices } from '@playwright/test';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');

// The end-to-end run uses its own PostgreSQL schema, so development data is never touched.
function databaseUrl(): string {
  let base = process.env.E2E_DATABASE_URL || process.env.DATABASE_URL;
  if (!base) {
    try {
      const env = readFileSync(resolve(root, 'apps/backend/.env'), 'utf8');
      base = env.match(/^DATABASE_URL\s*=\s*"?([^"\n]+)"?/m)?.[1];
    } catch {
      // fall through to the Docker default
    }
  }
  const url = new URL(base || 'postgresql://postgres:postgres_password@localhost:5433/mydb');
  url.searchParams.set('schema', 'reciptor_e2e');
  return url.toString();
}

const FRONTEND = 'http://localhost:5174';
const BACKEND = 'http://localhost:3002';
const FAKE_AI = 'http://localhost:4010';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: FRONTEND,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 1280, height: 800 },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'node fake-ai-server.mjs',
      cwd: here,
      url: `${FAKE_AI}/health`,
      reuseExistingServer: !process.env.CI,
      stdout: 'pipe',
    },
    {
      // Run from the repo root through --filter: apps/backend has its own
      // pnpm-workspace.yaml, which makes plain `pnpm exec` there try to reinstall.
      command:
        'pnpm --filter backend exec prisma migrate deploy && pnpm --filter backend build && pnpm --filter backend exec node dist/main.js',
      cwd: root,
      url: `${BACKEND}/`,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: {
        PORT: '3002',
        DATABASE_URL: databaseUrl(),
        JWT_SECRET: 'e2e-secret',
        FRONTEND_URL: FRONTEND,
        NODE_ENV: 'test',
        GROQ_API_KEY: 'e2e-fake-key',
        GEMINI_API_KEY: '',
        PEXELS_API_KEY: '',
        UNSPLASH_API_KEY: '',
        GROQ_API_URL: `${FAKE_AI}/chat/completions`,
        MEALDB_API_URL: FAKE_AI,
        DAILY_GENERATION_LIMIT: '10',
        // The real limiter (5/min per IP) would block a test run that registers many users.
        AUTH_RATE_LIMIT_MAX: '1000',
      },
    },
    {
      command: 'pnpm exec vite --port 5174 --strictPort',
      cwd: resolve(root, 'apps/frontend'),
      url: FRONTEND,
      reuseExistingServer: !process.env.CI,
      env: { VITE_API_URL: BACKEND },
    },
  ],
});

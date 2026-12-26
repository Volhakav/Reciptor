import { execSync } from 'node:child_process';
import { config } from 'dotenv';
import { resolve } from 'node:path';
import { testDatabaseUrl } from './test-database';

// Creates/updates the isolated test schema once before all integration tests.
export default function setup() {
  config({ path: resolve(__dirname, '../../.env') });
  const databaseUrl = testDatabaseUrl();
  try {
    execSync('npx prisma migrate deploy', {
      cwd: resolve(__dirname, '../..'),
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'pipe',
    });
  } catch (error) {
    const output = (error as { stderr?: Buffer }).stderr?.toString() ?? String(error);
    throw new Error(
      `Could not prepare the test database (is PostgreSQL running? try "pnpm db:up").\n${output}`,
    );
  }
}

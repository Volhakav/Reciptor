// The integration suite never touches the development data: it uses its own
// PostgreSQL schema ("reciptor_test") inside the same database.
export const TEST_SCHEMA = 'reciptor_test';

export function testDatabaseUrl(): string {
  const base =
    process.env.TEST_DATABASE_URL ||
    process.env.DATABASE_URL ||
    'postgresql://postgres:postgres_password@localhost:5433/mydb';
  const url = new URL(base);
  url.searchParams.set('schema', TEST_SCHEMA);
  return url.toString();
}

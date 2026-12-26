import { config } from 'dotenv';
import { resolve } from 'node:path';
import { testDatabaseUrl } from './test-database';

// Loaded in every test worker before the app is imported.
config({ path: resolve(__dirname, '../../.env') });
process.env.DATABASE_URL = testDatabaseUrl();
process.env.JWT_SECRET = 'integration-test-secret';
process.env.NODE_ENV = 'test';
// Fake keys: the AI providers are mocked at fetch level in the tests.
process.env.GROQ_API_KEY = 'test-groq-key';
// Empty (not deleted): the app loads .env itself and dotenv never overrides an
// existing variable, so this guarantees no real key leaks into the tests.
process.env.GEMINI_API_KEY = '';
process.env.PEXELS_API_KEY = '';
process.env.UNSPLASH_API_KEY = '';
process.env.DAILY_GENERATION_LIMIT = '3';

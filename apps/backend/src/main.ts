import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

async function bootstrap() {
  // Fail fast if critical configuration is missing instead of starting in a
  // silently broken state.
  requireEnv('DATABASE_URL');
  requireEnv('JWT_SECRET');

  // At least one AI provider must be configured for recipe generation to work.
  if (!process.env.GEMINI_API_KEY && !process.env.GROQ_API_KEY) {
    throw new Error('At least one of GEMINI_API_KEY or GROQ_API_KEY must be configured.');
  }

  const app = await NestFactory.create(AppModule);
  configureApp(app);
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`NestJS Backend running on: http://localhost:${port}`);
}
bootstrap();

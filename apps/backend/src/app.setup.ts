import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as cookieParserModule from 'cookie-parser';

// CommonJS build (tsc, no esModuleInterop) exposes the function directly; ESM
// loaders (Vitest) put it on `.default`. Support both.
const cookieParser: typeof cookieParserModule =
  (cookieParserModule as unknown as { default?: typeof cookieParserModule }).default ??
  cookieParserModule;

// Shared by main.ts and the integration tests so tests exercise the same
// pipeline (validation, cookies, CORS) as production.
export function configureApp(app: INestApplication): void {
  // Validate and type-convert every incoming DTO; unknown fields are stripped.
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
  app.use(cookieParser());
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });
}

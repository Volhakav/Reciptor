import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { PrismaClient } from '@prisma/client';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { RateLimitGuard } from '../../src/auth/guards/rate-limit.guard';

export type Agent = ReturnType<typeof request.agent>;

/** Boots the real application (same pipes/cookies/CORS as production). */
export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    // Registering many users from one IP would trip the 5/min limiter.
    .overrideGuard(RateLimitGuard)
    .useValue({ canActivate: () => true })
    .compile();

  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export const prisma = new PrismaClient();

/** Empties every table (the isolated test schema only). */
export async function resetDatabase(): Promise<void> {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE "User", "Product", "Recipe" RESTART IDENTITY CASCADE',
  );
}

let counter = 0;

/** Registers a user and returns a supertest agent that keeps the session cookie. */
export async function registerUser(
  app: INestApplication,
  overrides: Partial<Record<string, unknown>> = {},
) {
  counter += 1;
  const email = `user${counter}-${Date.now()}@example.test`;
  const agent = request.agent(app.getHttpServer());
  const response = await agent.post('/auth/register').send({
    firstName: 'Test',
    lastName: 'User',
    email,
    password: 'Passw0rdTest',
    gender: 'other',
    ...overrides,
  });
  return { agent, email, user: response.body.user as { id: string; email: string }, response };
}

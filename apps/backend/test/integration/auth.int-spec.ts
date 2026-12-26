import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, prisma, registerUser, resetDatabase } from '../helpers/app';

describe('Auth API', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });
  beforeEach(resetDatabase);

  it('registers a user, sets an HttpOnly cookie and never returns the password hash', async () => {
    const { response } = await registerUser(app);

    expect(response.status).toBe(201);
    expect(response.body.user.passwordHash).toBeUndefined();
    const cookie = String(response.headers['set-cookie']);
    expect(cookie).toMatch(/token=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  it('stores only a bcrypt hash of the password', async () => {
    const { email } = await registerUser(app);
    const stored = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(stored.passwordHash).not.toContain('Passw0rdTest');
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it('rejects a duplicate email or phone with a non-revealing message', async () => {
    const first = await registerUser(app, { phone: '500600700' });
    const sameEmail = await registerUser(app, { email: first.email });
    const samePhone = await registerUser(app, { phone: '500600700' });

    for (const { response } of [sameEmail, samePhone]) {
      expect(response.status).toBe(400);
      expect(response.body.message).toBe('User with these credentials already exists');
    }
  });

  it('validates the payload (bad email, weak password)', async () => {
    const { response } = await registerUser(app, { email: 'nope', password: 'abc' });
    expect(response.status).toBe(400);
    expect(response.body.message.join(' ')).toMatch(/email/);
    expect(response.body.message.join(' ')).toMatch(/Password/);
  });

  it('logs in with the right password and refuses the wrong one', async () => {
    const { email } = await registerUser(app);

    const ok = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'Passw0rdTest' });
    expect(ok.status).toBe(201);
    expect(String(ok.headers['set-cookie'])).toMatch(/token=/);

    const bad = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'Wrong0password' });
    expect(bad.status).toBe(401);
  });

  it('protects private endpoints: 401 without a cookie, 200 with one', async () => {
    const { agent } = await registerUser(app);
    expect((await request(app.getHttpServer()).get('/recipes/history')).status).toBe(401);
    expect((await agent.get('/recipes/history')).status).toBe(200);
  });

  it('also accepts the token as a Bearer header', async () => {
    const { response } = await registerUser(app);
    const token = String(response.headers['set-cookie']).match(/token=([^;]+)/)![1];
    const result = await request(app.getHttpServer())
      .get('/pantry')
      .set('Authorization', `Bearer ${token}`);
    expect(result.status).toBe(200);
  });

  it('logout clears the cookie, so the next request is unauthorized', async () => {
    const { agent } = await registerUser(app);
    expect((await agent.get('/pantry')).status).toBe(200);

    const out = await agent.post('/auth/logout');
    expect(out.status).toBe(204);
    expect(String(out.headers['set-cookie'])).toMatch(/token=;/);

    expect((await agent.get('/pantry')).status).toBe(401);
  });

  it('changes the password: the old one stops working, the new one works', async () => {
    const { agent, email } = await registerUser(app);
    const change = await agent
      .post('/auth/change-password')
      .send({ currentPassword: 'Passw0rdTest', newPassword: 'NewPassw0rd1' });
    expect(change.status).toBe(201);

    const oldLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'Passw0rdTest' });
    const newLogin = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'NewPassw0rd1' });
    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(201);
  });

  it('check-availability reports taken and free email/phone', async () => {
    const { email } = await registerUser(app, { phone: '111222333' });
    const http = request(app.getHttpServer());

    expect((await http.post('/auth/check-availability').send({ email })).body.email.available).toBe(
      false,
    );
    expect(
      (await http.post('/auth/check-availability').send({ email: 'free@example.test' })).body.email
        .available,
    ).toBe(true);
    expect(
      (await http.post('/auth/check-availability').send({ phone: '111222333' })).body.phone
        .available,
    ).toBe(false);
  });
});

import { HttpException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RateLimitGuard } from '../../src/auth/guards/rate-limit.guard';

const contextFor = (ip: string) =>
  ({
    switchToHttp: () => ({ getRequest: () => ({ socket: { remoteAddress: ip } }) }),
  }) as never;

describe('RateLimitGuard', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('allows 5 requests per minute and blocks the 6th with 429', () => {
    const guard = new RateLimitGuard();
    for (let i = 0; i < 5; i++) expect(guard.canActivate(contextFor('1.1.1.1'))).toBe(true);

    try {
      guard.canActivate(contextFor('1.1.1.1'));
      expect.unreachable();
    } catch (error) {
      expect((error as HttpException).getStatus()).toBe(429);
    }
  });

  it('counts each IP separately', () => {
    const guard = new RateLimitGuard();
    for (let i = 0; i < 5; i++) guard.canActivate(contextFor('1.1.1.1'));
    expect(guard.canActivate(contextFor('2.2.2.2'))).toBe(true);
  });

  it('resets after the window passes', () => {
    const guard = new RateLimitGuard();
    for (let i = 0; i < 5; i++) guard.canActivate(contextFor('1.1.1.1'));
    vi.advanceTimersByTime(61_000);
    expect(guard.canActivate(contextFor('1.1.1.1'))).toBe(true);
  });
});

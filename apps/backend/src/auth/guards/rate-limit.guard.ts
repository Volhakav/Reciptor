import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

/**
 * Simple in-memory rate limiter per IP.
 * Protects auth endpoints (register/login) from brute-force and spam.
 * Not suitable for multi-instance deployments without a shared store (Redis),
 * but sufficient for a single-instance diploma project.
 */
@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly logger = new Logger(RateLimitGuard.name);
  private readonly buckets = new Map<string, { count: number; resetAt: number }>();

  // 5 requests per minute per IP by default (AUTH_RATE_LIMIT_MAX overrides it, e.g. in e2e runs).
  private readonly maxRequests = Number(process.env.AUTH_RATE_LIMIT_MAX) || 5;
  private readonly windowMs = 60_000;

  private getIp(request: Request & { socket?: { remoteAddress?: string } }): string {
    return request.socket?.remoteAddress ?? 'unknown';
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const ip = this.getIp(request);
    const now = Date.now();

    const entry = this.buckets.get(ip);

    if (!entry || now > entry.resetAt) {
      this.buckets.set(ip, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    if (entry.count >= this.maxRequests) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      this.logger.warn(`Rate limit exceeded for IP ${ip}, retry after ${retryAfter}s`);
      throw new HttpException(
        `Too many requests. Please try again in ${retryAfter} second(s).`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    entry.count += 1;
    return true;
  }
}

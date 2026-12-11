import { Request } from 'express';

export interface AuthenticatedUser {
  id: string;
  email: string;
}

/** Request shape produced by the JWT strategy (`validate`). */
export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

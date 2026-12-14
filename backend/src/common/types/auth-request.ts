import type { Request } from 'express';
import type { Role } from '@prisma/client';

export interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user: JwtPayload;
}

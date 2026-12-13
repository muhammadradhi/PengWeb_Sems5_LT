import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

const buatContext = (request: Record<string, unknown>) =>
  ({
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => request }),
  }) as unknown as ExecutionContext;

describe('JwtAuthGuard', () => {
  const jwt = new JwtService({ secret: 'rahasia-uji' });
  const reflector = { getAllAndOverride: jest.fn() };
  const guard = new JwtAuthGuard(jwt, reflector as unknown as Reflector);

  beforeEach(() => reflector.getAllAndOverride.mockReturnValue(false));

  it('mengizinkan endpoint @Public tanpa token', async () => {
    reflector.getAllAndOverride.mockReturnValue(true);
    await expect(guard.canActivate(buatContext({ headers: {} }))).resolves.toBe(
      true,
    );
  });

  it('401 jika header Authorization tidak ada', async () => {
    await expect(
      guard.canActivate(buatContext({ headers: {} })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('401 jika token tidak valid', async () => {
    const req = { headers: { authorization: 'Bearer token.palsu.sekali' } };
    await expect(guard.canActivate(buatContext(req))).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });

  it('token valid -> payload disimpan di request.user', async () => {
    const token = await jwt.signAsync({
      sub: 1,
      email: 'a@b.c',
      role: 'OWNER',
    });
    const req: Record<string, unknown> = {
      headers: { authorization: `Bearer ${token}` },
    };
    await expect(guard.canActivate(buatContext(req))).resolves.toBe(true);
    expect(req.user).toMatchObject({ sub: 1, role: 'OWNER' });
  });
});

describe('RolesGuard', () => {
  const reflector = { getAllAndOverride: jest.fn() };
  const guard = new RolesGuard(reflector as unknown as Reflector);

  it('lolos jika endpoint tidak membutuhkan role', () => {
    reflector.getAllAndOverride.mockReturnValue(undefined);
    expect(guard.canActivate(buatContext({ user: { role: 'OWNER' } }))).toBe(
      true,
    );
  });

  it('403 jika role user tidak sesuai', () => {
    reflector.getAllAndOverride.mockReturnValue(['ADMIN']);
    expect(() =>
      guard.canActivate(buatContext({ user: { role: 'OWNER' } })),
    ).toThrow(ForbiddenException);
  });

  it('lolos jika role sesuai', () => {
    reflector.getAllAndOverride.mockReturnValue(['ADMIN']);
    expect(guard.canActivate(buatContext({ user: { role: 'ADMIN' } }))).toBe(
      true,
    );
  });
});

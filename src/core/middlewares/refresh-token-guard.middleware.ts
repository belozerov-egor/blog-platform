import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '../types/http-statuses';
import { jwtService } from '../../auth/application/jwt.service';
import { refreshTokenBlacklistRepository } from '../../auth/repositories/refresh-token-blacklist.repository';

export const refreshTokenGuardMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  let payload: { userId: string; jti: string; exp: number };
  try {
    payload = jwtService.verify<{ userId: string; jti: string; exp: number }>(
      refreshToken,
      'refreshToken',
    );
  } catch {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const isBlacklisted = await refreshTokenBlacklistRepository.isBlacklisted(
    payload.jti,
  );
  if (isBlacklisted) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  req.refreshTokenPayload = payload;
  next();
};

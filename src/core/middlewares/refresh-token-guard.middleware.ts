import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '../types/http-statuses';
import { jwtService, securityService } from '../../compossition-root';
import { UnauthorizedError } from '../errors/unauthorized.error';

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

  let payload: {
    userId: string;
    jti: string;
    deviceId: string;
    iat: number;
    exp: number;
  };
  try {
    payload = jwtService.verify<{
      userId: string;
      jti: string;
      deviceId: string;
      iat: number;
      exp: number;
    }>(refreshToken, 'refreshToken');
  } catch {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  try {
    await securityService.verifyDeviceVersion(payload.deviceId, payload.iat);
  } catch (e) {
    if (e instanceof UnauthorizedError) {
      res.sendStatus(HttpStatus.Unauthorized);
      return;
    }
    throw e;
  }

  req.refreshTokenPayload = payload;
  next();
};

import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '../types/http-statuses';
import { jwtService } from '../../auth/application/jwt.service';

export const jwtAuthGuardMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwtService.verify<{ userId: string; userLogin: string }>(
      token,
      'accessToken',
    );

    req.user = {
      userId: payload.userId,
      userLogin: payload.userLogin,
    };

    next();
  } catch {
    res.sendStatus(HttpStatus.Unauthorized);
  }
};

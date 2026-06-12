import { NextFunction, Request, Response } from 'express';
import { HttpStatus } from '../types/http-statuses';
import { apiCallLogRepository } from '../../compossition-root';

const WINDOW_MS = 10_000;
const MAX_ATTEMPTS = 5;

export const rateLimitMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const ip = req.ip ?? 'unknown';
  const url = req.baseUrl + req.path;
  const now = new Date();
  const windowStart = new Date(now.getTime() - WINDOW_MS);

  await apiCallLogRepository.add(ip, url, now);
  const count = await apiCallLogRepository.countSince(ip, url, windowStart);

  if (count > MAX_ATTEMPTS) {
    res.sendStatus(HttpStatus.TooManyRequests);
    return;
  }
  next();
};

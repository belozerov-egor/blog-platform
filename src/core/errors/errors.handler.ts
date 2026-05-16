import { Response } from 'express';
import { HttpStatus } from '../types/http-statuses';
import { RepositoryNotFoundError } from './repository-not-found.error';
import { UnauthorizedError } from './unauthorized.error';
import { ForbiddenError } from './forbidden.error';
import { ConflictError } from './conflict.error';
import { BadRequestError } from './bad-request.error';

export function errorsHandler(error: unknown, res: Response): void {
  if (error instanceof RepositoryNotFoundError) {
    res.sendStatus(HttpStatus.NotFound);
    return;
  }

  if (error instanceof UnauthorizedError) {
    res.sendStatus(HttpStatus.Unauthorized);
    return;
  }

  if (error instanceof ForbiddenError) {
    res.sendStatus(HttpStatus.Forbidden);
    return;
  }

  if (error instanceof ConflictError || error instanceof BadRequestError) {
    res.status(HttpStatus.BadRequest).json({
      errorsMessages: [{ message: error.message, field: error.field }],
    });
    return;
  }

  res.sendStatus(HttpStatus.InternalServerError);
}

import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { authService } from '../../../compossition-root';

export const passwordRecoveryHandler = async (
  req: Request<{}, {}, { email: string }>,
  res: Response,
) => {
  try {
    await authService.requestPasswordRecovery(req.body.email);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};

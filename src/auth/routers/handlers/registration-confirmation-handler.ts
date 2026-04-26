import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { authService } from '../../application/auth.service';
import { HttpStatus } from '../../../core/types/http-statuses';

export const registrationConfirmationHandler = async (
  req: Request<{}, {}, { code: string }>,
  res: Response,
) => {
  try {
    await authService.registrationConfirmation(req.body.code);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};

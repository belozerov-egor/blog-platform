import { Request, Response } from 'express';
import { authService } from '../../application/auth.service';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';

export const registrationEmailResendingHandler = async (
  req: Request<{}, {}, { email: string }>,
  res: Response,
) => {
  try {
    await authService.resendConfirmationEmail(req.body.email);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};

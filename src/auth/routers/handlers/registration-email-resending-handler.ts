import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { authService } from '../../../compossition-root';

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

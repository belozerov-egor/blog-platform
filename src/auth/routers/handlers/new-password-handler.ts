import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { authService } from '../../../compossition-root';

export const newPasswordHandler = async (
  req: Request<{}, {}, { newPassword: string; recoveryCode: string }>,
  res: Response,
) => {
  try {
    await authService.confirmPasswordRecovery(
      req.body.newPassword,
      req.body.recoveryCode,
    );
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};

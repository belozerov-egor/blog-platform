import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { UserAttributes } from '../../../users/application/dtos/user-attributes';
import { HttpStatus } from '../../../core/types/http-statuses';
import { authService } from '../../../compossition-root';

export const registerHandler = async (
  req: Request<{}, {}, UserAttributes>,
  res: Response,
) => {
  try {
    await authService.registration(req.body);
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};

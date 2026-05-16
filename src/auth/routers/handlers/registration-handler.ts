import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { UserAttributes } from '../../../users/application/dtos/user-attributes';
import { authService } from '../../application/auth.service';
import { HttpStatus } from '../../../core/types/http-statuses';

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

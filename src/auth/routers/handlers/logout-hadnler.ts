import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { authService } from '../../application/auth.service';
import { HttpStatus } from '../../../core/types/http-statuses';

export const logoutHandler = async (req: Request, res: Response) => {
  try {
    await authService.logout(req.refreshTokenPayload!);
    res.clearCookie('refreshToken');
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};

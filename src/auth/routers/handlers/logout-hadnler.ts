import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { HttpStatus } from '../../../core/types/http-statuses';
import { authService } from '../../../compossition-root';

export const logoutHandler = async (req: Request, res: Response) => {
  try {
    await authService.logout(req.refreshTokenPayload!);
    res.clearCookie('refreshToken');
    res.sendStatus(HttpStatus.NoContent);
  } catch (error) {
    errorsHandler(error, res);
  }
};

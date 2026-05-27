import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { authService } from '../../../compossition-root';

export const meHandlers = async (req: Request, res: Response) => {
  try {
    const user = await authService.me(req.user!.userId);
    res.send(user);
  } catch (error) {
    errorsHandler(error, res);
  }
};

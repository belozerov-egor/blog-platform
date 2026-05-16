import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { authService } from '../../application/auth.service';

export const refreshTokenHandler = async (req: Request, res: Response) => {
  try {
    const { accessToken, refreshToken: newRefreshToken } =
      await authService.refreshToken(req.refreshTokenPayload!);
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: true,
    });
    res.json({ accessToken });
  } catch (error) {
    errorsHandler(error, res);
  }
};

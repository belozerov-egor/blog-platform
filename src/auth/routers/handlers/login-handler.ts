import { Request, Response } from 'express';
import { errorsHandler } from '../../../core/errors/errors.handler';
import { LoginInput } from '../input/login-input';
import { authService } from '../../../compossition-root';

export const loginHandler = async (
  req: Request<{}, {}, LoginInput>,
  res: Response,
) => {
  try {
    const ip = req.ip ?? 'unknown';
    const title = req.headers['user-agent'] ?? 'unknown';
    const { accessToken, refreshToken } = await authService.login(
      req.body.loginOrEmail,
      req.body.password,
      ip,
      title,
    );
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: true });
    res.send({ accessToken });
  } catch (e) {
    errorsHandler(e, res);
  }
};

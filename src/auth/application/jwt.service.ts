import jwt from 'jsonwebtoken';

const ACCESS_SECRET = process.env.ACCESS_SECRET || 'fallback_secret_key';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'fallback_secret_key';
const JWT_EXPIRES_IN = parseInt(
  process.env.JWT_EXPIRES_IN_SECONDS || '3600',
  10,
);

export const jwtService = {
  sign(
    accessPayload: object,
    refreshPayload: object,
  ): { accessToken: string; refreshToken: string } {
    const accessToken = jwt.sign(accessPayload, ACCESS_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
    const refreshToken = jwt.sign(refreshPayload, REFRESH_SECRET, {
      expiresIn: JWT_EXPIRES_IN * 2,
    });

    return {
      accessToken,
      refreshToken,
    };
  },

  verify<T>(token: string, type: 'accessToken' | 'refreshToken'): T {
    return jwt.verify(
      token,
      type === 'accessToken' ? ACCESS_SECRET : REFRESH_SECRET,
    ) as T;
  },
};

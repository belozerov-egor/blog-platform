import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key';
const JWT_EXPIRES_IN = parseInt(
  process.env.JWT_EXPIRES_IN_SECONDS || '3600',
  10,
);

export const jwtService = {
  sign(payload: object): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  },

  verify<T>(token: string): T {
    return jwt.verify(token, JWT_SECRET) as T;
  },
};

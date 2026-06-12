export {};

declare global {
  namespace Express {
    export interface Request {
      user?: {
        userId: string;
        userLogin: string;
      };
      refreshTokenPayload?: {
        userId: string;
        jti: string;
        deviceId: string;
        iat: number;
        exp: number;
      };
    }
  }
}

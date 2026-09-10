import { Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { type Request } from 'express';
import { RefreshTokenContextDto } from '../dto/refresh-token-context.dto';
import { DevicesRepository } from '../../../security-devices/infrastructure/devices.repository';
import { REFRESH_TOKEN_SECRET } from '../../../constants';

export type RefreshTokenPayload = {
  userId: string;
  userLogin: string;
  deviceId: string;
  iat: number;
  exp: number;
};

//refresh токен приходит только в http-only куке, заголовок Authorization здесь не используется
const extractRefreshTokenFromCookie = (req: Request): string | null => {
  const token: unknown = req.cookies?.refreshToken;

  return typeof token === 'string' && token.length > 0 ? token : null;
};

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'refresh-token',
) {
  constructor(private readonly devicesRepository: DevicesRepository) {
    super({
      jwtFromRequest: extractRefreshTokenFromCookie,
      ignoreExpiration: false,
      secretOrKey: REFRESH_TOKEN_SECRET,
      passReqToCallback: true,
    });
  }

  async validate(
    req: Request,
    payload: RefreshTokenPayload,
  ): Promise<RefreshTokenContextDto> {
    const device = await this.devicesRepository.findDevice(payload.deviceId);

    //сессия завершена (logout или удаление девайса) — токен больше не валиден
    if (!device || device.userId !== payload.userId) {
      throw new UnauthorizedException();
    }

    //токен не последний выданный для этой сессии (уже был использован в refresh-token)
    if (device.token !== extractRefreshTokenFromCookie(req)) {
      throw new UnauthorizedException();
    }

    return {
      userId: payload.userId,
      userLogin: payload.userLogin,
      deviceId: payload.deviceId,
    };
  }
}

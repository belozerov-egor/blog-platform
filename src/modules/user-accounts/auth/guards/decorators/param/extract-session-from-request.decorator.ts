import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { RefreshTokenContextDto } from '../../dto/refresh-token-context.dto';

type RequestWithSession = Request & {
  user?: RefreshTokenContextDto;
};

//достаёт данные сессии, положенные в req.user гвардом RefreshTokenGuard
export const ExtractSessionFromRequest = createParamDecorator(
  (data: unknown, context: ExecutionContext): RefreshTokenContextDto => {
    const request = context.switchToHttp().getRequest<RequestWithSession>();

    const user = request.user;

    if (!user?.userId || !user?.userLogin || !user?.deviceId) {
      throw new UnauthorizedException(
        'there is no session in the request object!',
      );
    }

    return {
      userId: user.userId,
      userLogin: user.userLogin,
      deviceId: user.deviceId,
    };
  },
);

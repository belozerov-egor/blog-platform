import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RefreshTokenContextDto } from '../dto/refresh-token-context.dto';

@Injectable()
export class RefreshTokenGuard extends AuthGuard('refresh-token') {
  handleRequest<TUser = RefreshTokenContextDto>(
    err: unknown,
    user: TUser,
  ): TUser {
    if (err || !user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}

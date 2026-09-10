import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserContextDto } from '../dto/user-context.dto';

@Injectable()
export class JwtOptionalAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = UserContextDto>(
    err: unknown,
    user: TUser,
  ): TUser | null {
    if (err || !user) {
      return null;
    }
    return user;
  }
}

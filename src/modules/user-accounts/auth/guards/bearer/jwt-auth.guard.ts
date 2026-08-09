import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserContextDto } from '../dto/user-context.dto';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser = UserContextDto>(err: unknown, user: TUser): TUser {
    if (err || !user) {
      // здесь можно выбросить любую свою ошибку
      throw new UnauthorizedException();
    }
    return user;
  }
}

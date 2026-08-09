import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class BaseAuthGuard implements CanActivate {
  private readonly validUsername = 'admin';
  private readonly validPassword = 'qwerty';
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers.authorization;
    console.log(authHeader);
    if (!authHeader) {
      throw new UnauthorizedException();
    }
    const [authType, token] = authHeader.split(' ');
    if (authType !== 'Basic') {
      throw new UnauthorizedException();
    }
    const [username, password] = Buffer.from(token, 'base64')
      .toString()
      .split(':');
    if (username !== this.validUsername || password !== this.validPassword) {
      throw new UnauthorizedException();
    }
    return true;
  }
}

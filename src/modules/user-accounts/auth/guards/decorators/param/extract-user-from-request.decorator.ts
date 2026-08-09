import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { UserContextDto } from '../../dto/user-context.dto';

type RequestWithUser = Request & {
  user?: UserContextDto;
};

export const ExtractUserFromRequest = createParamDecorator(
  (data: unknown, context: ExecutionContext): UserContextDto => {
    const request = context.switchToHttp().getRequest<RequestWithUser>();

    const user = request.user;

    if (!user?.userId || !user?.userLogin) {
      throw new UnauthorizedException(
        'there is no user in the request object!',
      );
    }

    return {
      userId: user.userId,
      userLogin: user.userLogin,
    };
  },
);

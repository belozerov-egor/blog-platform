import crypto from 'crypto';
import { usersRepository } from '../../users/repositories/users.repository';
import { bcryptService } from './bcrypt.service';
import { UnauthorizedError } from '../../core/errors/unauthorized.error';
import { TMe } from '../domain/me';
import { usersQueryRepository } from '../../users/repositories/users.query.repository';
import { UserAttributes } from '../../users/application/dtos/user-attributes';
import { User } from '../../users/domain/user';
import { usersService } from '../../users/application/user.service';
import { emailService } from '../../core/email/email.service';
import { jwtService } from './jwt.service';
import { BadRequestError } from '../../core/errors/bad-request.error';
import { RepositoryNotFoundError } from '../../core/errors/repository-not-found.error';
import { CONFIRMATION_CODE_TTL_MS } from '../../core/config/confirmation.config';
import { refreshTokenBlacklistRepository } from '../repositories/refresh-token-blacklist.repository';

export const authService = {
  async login(
    loginOrEmail: string,
    password: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    // Проверяем пользователя
    const user = await usersRepository.findByLoginOrEmail(loginOrEmail);

    if (!user) {
      throw new UnauthorizedError();
    }

    const isMatch = await bcryptService.checkPassword(
      password,
      user.passwordHash,
    );
    if (!isMatch) {
      throw new UnauthorizedError();
    }

    // Генерируем JWT
    const payload = {
      userId: user._id.toString(), // или user.id
      userLogin: user.login,
    };
    const refreshTokenPayload = {
      userId: user._id.toString(),
      jti: crypto.randomUUID(),
    };

    const { accessToken, refreshToken } = jwtService.sign(
      payload,
      refreshTokenPayload,
    );

    return { accessToken, refreshToken };
  },
  async registration(dto: UserAttributes): Promise<void> {
    const { login, email, password } = dto;
    await usersService.assertLoginAndEmailUnique(login, email);

    const passwordHash = await bcryptService.generateHash(password);
    const isDev = process.env.NODE_ENV !== 'production';

    const newUser: User = {
      login,
      email,
      passwordHash,
      createdAt: new Date(),
      emailConfirmation: {
        code: crypto.randomUUID(),
        expiresAt: new Date(Date.now() + CONFIRMATION_CODE_TTL_MS),
        isConfirmed: isDev,
      },
    };
    await usersRepository.create(newUser);
    if (!isDev) {
      emailService
        .sendConfirmationEmail(newUser.email, newUser.emailConfirmation.code)
        .catch((error) => {
          console.error(error);
        });
    }
  },
  async registrationConfirmation(code: string): Promise<void> {
    await usersRepository.confirm(code);
  },

  async resendConfirmationEmail(email: string): Promise<void> {
    let user;
    try {
      user = await usersRepository.findByEmailOrFail(email);
    } catch (e) {
      if (e instanceof RepositoryNotFoundError) {
        throw new BadRequestError(
          'User with this email does not exist',
          'email',
        );
      }
      throw e;
    }
    if (user.emailConfirmation.isConfirmed) {
      throw new BadRequestError('Email already confirmed', 'email');
    }
    const newCode = crypto.randomUUID();
    const newExpiresAt = new Date(Date.now() + CONFIRMATION_CODE_TTL_MS);
    await usersRepository.updateConfirmationCode(email, newCode, newExpiresAt);
    emailService
      .sendConfirmationEmail(email, newCode)
      .catch((error) => console.error(error));
  },
  async me(userId: string): Promise<TMe> {
    const user = await usersQueryRepository.findByIdOrFail(userId);
    return {
      email: user.email,
      userId: user.id,
      login: user.login,
    };
  },
  async refreshToken(tokenPayload: {
    userId: string;
    jti: string;
    exp: number;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    const { userId, jti: oldJti, exp } = tokenPayload;
    const user = await usersQueryRepository.findByIdOrFail(userId);
    await refreshTokenBlacklistRepository.add(oldJti, new Date(exp * 1000));
    const { accessToken, refreshToken } = jwtService.sign(
      { userId: user.id, userLogin: user.login },
      { userId: user.id, jti: crypto.randomUUID() },
    );
    return { accessToken, refreshToken };
  },
  async logout(tokenPayload: { jti: string; exp: number }): Promise<void> {
    const { jti, exp } = tokenPayload;
    await refreshTokenBlacklistRepository.add(jti, new Date(exp * 1000));
  },
};

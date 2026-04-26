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

export const authService = {
  async login(
    loginOrEmail: string,
    password: string,
  ): Promise<{ accessToken: string }> {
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

    const accessToken = jwtService.sign(payload);

    return { accessToken };
  },
  async registration(dto: UserAttributes): Promise<void> {
    const { login, email, password } = dto;
    await usersService.assertLoginAndEmailUnique(login, email);

    const passwordHash = await bcryptService.generateHash(password);

    const newUser: User = {
      login,
      email,
      passwordHash,
      createdAt: new Date(),
      emailConfirmation: {
        code: crypto.randomUUID(),
        expiresAt: new Date(Date.now() + CONFIRMATION_CODE_TTL_MS),
        isConfirmed: false,
      },
    };
    await usersRepository.create(newUser);
    emailService
      .sendConfirmationEmail(newUser.email, newUser.emailConfirmation.code)
      .catch((error) => {
        console.error(error);
      });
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
    if (!user) {
      throw new UnauthorizedError();
    }
    return {
      email: user.email,
      userId: user.id,
      login: user.login,
    };
  },
};

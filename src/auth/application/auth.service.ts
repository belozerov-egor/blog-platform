import crypto from 'crypto';
import { UnauthorizedError } from '../../core/errors/unauthorized.error';
import { TMe } from '../domain/me';
import { UserAttributes } from '../../users/application/dtos/user-attributes';
import { User } from '../../users/domain/user';
import { emailService } from '../../core/email/email.service';
import { BadRequestError } from '../../core/errors/bad-request.error';
import { RepositoryNotFoundError } from '../../core/errors/repository-not-found.error';
import { CONFIRMATION_CODE_TTL_MS } from '../../core/config/confirmation.config';
import { BcryptService } from './bcrypt.service';
import { UsersRepository } from '../../users/repositories/users.repository';
import { UsersQueryRepository } from '../../users/repositories/users.query.repository';
import { UsersService } from '../../users/application/user.service';
import { JwtService } from './jwt.service';
import { SecurityService } from '../../security/application/security.service';
import { Device } from '../../security/domain/device';
import { inject, injectable } from 'inversify';

@injectable()
export class AuthService {
  constructor(
    @inject(BcryptService) private readonly bcryptService: BcryptService,
    @inject(UsersRepository) private readonly usersRepository: UsersRepository,
    @inject(UsersQueryRepository)
    public usersQueryRepository: UsersQueryRepository,
    @inject(UsersService) private readonly usersService: UsersService,
    @inject(JwtService) private readonly jwtService: JwtService,
    @inject(SecurityService) private readonly securityService: SecurityService,
  ) {}
  async login(
    loginOrEmail: string,
    password: string,
    ip: string,
    title: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.usersRepository.findByLoginOrEmail(loginOrEmail);

    if (!user) {
      throw new UnauthorizedError();
    }

    const isMatch = await this.bcryptService.checkPassword(
      password,
      user.passwordHash,
    );
    if (!isMatch) {
      throw new UnauthorizedError();
    }

    const deviceId = crypto.randomUUID();
    const accessPayload = {
      userId: user._id.toString(),
      userLogin: user.login,
    };
    const refreshTokenPayload = {
      userId: user._id.toString(),
      jti: crypto.randomUUID(),
      deviceId,
    };

    const { accessToken, refreshToken, iat, exp } = this.jwtService.sign(
      accessPayload,
      refreshTokenPayload,
    );
    const device: Device = {
      deviceId,
      userId: user._id.toString(),
      title,
      ip,
      lastActiveDate: new Date(iat * 1000).toISOString(),
      exp: new Date(exp * 1000),
      iat,
    };
    await this.securityService.createDevice(device);
    return { accessToken, refreshToken };
  }
  async registration(dto: UserAttributes): Promise<void> {
    const { login, email, password } = dto;
    await this.usersService.assertLoginAndEmailUnique(login, email);

    const passwordHash = await this.bcryptService.generateHash(password);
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
    await this.usersRepository.create(newUser);
    if (!isDev) {
      emailService
        .sendConfirmationEmail(newUser.email, newUser.emailConfirmation.code)
        .catch((error) => {
          console.error(error);
        });
    }
  }
  async registrationConfirmation(code: string): Promise<void> {
    await this.usersRepository.confirm(code);
  }

  async requestPasswordRecovery(email: string): Promise<void> {
    const user = await this.usersRepository.findByLoginOrEmail(email);
    if (!user) {
      return;
    }
    const code = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + CONFIRMATION_CODE_TTL_MS);
    await this.usersRepository.setPasswordRecoveryCode(email, code, expiresAt);
    emailService
      .sendPasswordRecoveryEmail(email, code)
      .catch((error) => console.error(error));
  }

  async confirmPasswordRecovery(
    newPassword: string,
    recoveryCode: string,
  ): Promise<void> {
    const user = await this.usersRepository.findByRecoveryCode(recoveryCode);
    if (!user || !user.passwordRecovery) {
      throw new BadRequestError('Recovery code is incorrect', 'recoveryCode');
    }
    if (user.passwordRecovery.expiresAt < new Date()) {
      throw new BadRequestError('Recovery code is expired', 'recoveryCode');
    }
    const passwordHash = await this.bcryptService.generateHash(newPassword);
    await this.usersRepository.updatePasswordHash(user._id, passwordHash);
  }

  async resendConfirmationEmail(email: string): Promise<void> {
    let user;
    try {
      user = await this.usersRepository.findByEmailOrFail(email);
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
    await this.usersRepository.updateConfirmationCode(
      email,
      newCode,
      newExpiresAt,
    );
    emailService
      .sendConfirmationEmail(email, newCode)
      .catch((error) => console.error(error));
  }
  async me(userId: string): Promise<TMe> {
    const user = await this.usersQueryRepository.findByIdOrFail(userId);
    return {
      email: user.email,
      userId: user.id,
      login: user.login,
    };
  }
  async refreshToken(tokenPayload: {
    userId: string;
    jti: string;
    deviceId: string;
    iat: number;
    exp: number;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    const { userId, deviceId } = tokenPayload;
    const user = await this.usersQueryRepository.findByIdOrFail(userId);

    const {
      accessToken,
      refreshToken,
      iat: newIat,
      exp: newExp,
    } = this.jwtService.sign(
      { userId: user.id, userLogin: user.login },
      { userId: user.id, jti: crypto.randomUUID(), deviceId },
    );

    await this.securityService.updateDeviceActivity(
      deviceId,
      newIat,
      new Date(newExp * 1000),
      new Date(newIat * 1000).toISOString(),
    );

    return { accessToken, refreshToken };
  }
  async logout(tokenPayload: { deviceId: string }): Promise<void> {
    await this.securityService.deleteDevice(tokenPayload.deviceId);
  }
}

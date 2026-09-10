import { UsersRepository } from '../../users/infrastructure/users.repisitory';
import { BcryptService } from './bcrypt.service';
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserContextDto } from '../guards/dto/user-context.dto';
import { JwtService } from '@nestjs/jwt';
import { EmailService } from '../../../notify/email.service';
import { CommandBus } from '@nestjs/cqrs';
import { CreateDeviceCommand } from '../../security-devices/application/usecases/create-device.usecase';
import { DeleteDeviceCommand } from '../../security-devices/application/usecases/delete-device.usecase';
import { UpdateDeviceCommand } from '../../security-devices/application/usecases/update-device.usecase';
import {
  ACCESS_TOKEN_EXPIRES_IN,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_EXPIRES_IN,
  REFRESH_TOKEN_SECRET,
} from '../../constants';

export type JwtMeta = {
  iat: number;
  exp: number;
  deviceId: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UsersRepository,
    private readonly bcryptService: BcryptService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
    private readonly commandBus: CommandBus,
  ) {}
  async validate(
    loginOrEmail: string,
    password: string,
  ): Promise<UserContextDto> {
    const user = await this.userRepository.findByLoginOrEmail(loginOrEmail);
    if (!user) {
      throw new UnauthorizedException();
    }
    const isMatch = await this.bcryptService.checkPassword(
      password,
      user.passwordHash,
    );
    if (!isMatch) {
      throw new UnauthorizedException();
    }
    return {
      userId: user._id.toString(),
      userLogin: user.login,
    };
  }
  async login(
    userId: string,
    userLogin: string,
    userIp: string,
    userAgent: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const deviceId = crypto.randomUUID();

    const { accessToken, refreshToken } = await this.createTokenPair(
      userId,
      userLogin,
      deviceId,
    );

    const { iat, exp } = this.jwtService.decode<JwtMeta>(refreshToken);

    await this.commandBus.execute(
      new CreateDeviceCommand({
        userId,
        ip: userIp,
        title: userAgent,
        deviceId,
        exp: new Date(exp * 1000),
        lastActiveDate: new Date(iat * 1000),
        token: refreshToken,
      }),
    );

    return { accessToken, refreshToken };
  }
  async registrationConfirmation(code: string) {
    const user = await this.userRepository.findUserByConfirmationCode(code);
    if (user.isConfirmed) {
      throw new BadRequestException({
        errorsMessages: [{ field: 'code', message: 'user already confirmed' }],
      });
    }
    user.isConfirmed = true;
    await this.userRepository.save(user);
  }
  async registrationEmailResanding(email: string) {
    const user = await this.userRepository.findUserOrFail(email);
    if (user.isConfirmed) {
      throw new BadRequestException({
        errorsMessages: [{ field: 'email', message: 'user already confirmed' }],
      });
    }
    const confirmCode = crypto.randomUUID();
    user.confirmationCode = confirmCode;
    await this.userRepository.save(user);
    this.emailService
      .sendConfirmationEmail(user.email, confirmCode)
      .catch((error) => {
        console.error('Error sending confirmation email', error);
      });
  }
  async passwordRecovery(email: string) {
    const user = await this.userRepository.findUserOrFail(email);
    const recoveryCode = crypto.randomUUID();
    user.recoveryCode = recoveryCode;
    await this.userRepository.save(user);
    this.emailService
      .sendPasswordRecoveryEmail(user.email, recoveryCode)
      .catch((error) => {
        console.error('Error sending password recovery email', error);
      });
  }
  async newPassword(recoveryCode: string, newPassword: string) {
    const user = await this.userRepository.findUserByRecoveryCode(recoveryCode);
    if (!user) {
      throw new BadRequestException({
        errorsMessages: [
          { field: 'recoveryCode', message: 'invalid recovery code' },
        ],
      });
    }
    user.passwordHash = await this.bcryptService.generateHash(newPassword);
    user.recoveryCode = null;
    await this.userRepository.save(user);
  }

  async logout(userId: string, deviceId: string) {
    await this.commandBus.execute(new DeleteDeviceCommand(deviceId, userId));
  }

  async refreshToken(
    userId: string,
    userLogin: string,
    deviceId: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const { accessToken, refreshToken } = await this.createTokenPair(
      userId,
      userLogin,
      deviceId,
    );

    //девайс обновляется НОВЫМ токеном: иначе старый refresh остался бы валидным
    await this.commandBus.execute(
      new UpdateDeviceCommand(deviceId, refreshToken, userId),
    );

    return { accessToken, refreshToken };
  }

  private async createTokenPair(
    userId: string,
    userLogin: string,
    deviceId: string,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = await this.jwtService.signAsync(
      { userId, userLogin },
      {
        secret: ACCESS_TOKEN_SECRET,
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,
      },
    );

    //jti гарантирует, что два токена, выпущенные в одну секунду, будут разными
    const refreshToken = await this.jwtService.signAsync(
      { userId, userLogin, deviceId, jti: crypto.randomUUID() },
      {
        secret: REFRESH_TOKEN_SECRET,
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
      },
    );

    return { accessToken, refreshToken };
  }
}

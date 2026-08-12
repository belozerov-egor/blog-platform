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

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UsersRepository,
    private readonly bcryptService: BcryptService,
    private readonly jwtService: JwtService,
    private readonly emailService: EmailService,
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
  login(userId: string, userLogin: string) {
    return { accessToken: this.jwtService.sign({ userId, userLogin }) };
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
}

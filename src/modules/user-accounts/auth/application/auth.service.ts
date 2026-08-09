import { UsersRepository } from '../../users/infrastructure/users.repisitory';
import { BcryptService } from './bcrypt.service';
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserContextDto } from '../guards/dto/user-context.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UsersRepository,
    private readonly bcryptService: BcryptService,
    private readonly jwtService: JwtService,
  ) {}
  async validate(
    loginOrEmail: string,
    password: string,
  ): Promise<UserContextDto> {
    const user = await this.userRepository.findUserOrFail(loginOrEmail);
    console.log(user);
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
}

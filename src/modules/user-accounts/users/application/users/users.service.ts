import { Injectable } from '@nestjs/common';
import { CreateUserDto } from '../../dto/create-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User, type UserModelType } from '../../domain/user.entity';
import { UsersRepository } from '../../infrastructure/users.repisitory';
import { BcryptService } from '../../../auth/application/bcrypt.service';
import { EmailService } from '../../../../notify/email.service';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private UserModel: UserModelType,
    private userRepository: UsersRepository,
    private bcryptService: BcryptService,
    private emailService: EmailService,
  ) {}
  async createUser({ email, login, password }: CreateUserDto): Promise<string> {
    await this.userRepository.checkLoginAndEmailAreUniqueOrFail({
      email,
      login,
    });
    const passwordHash: string =
      await this.bcryptService.generateHash(password);
    const user = this.UserModel.createInstance(
      {
        email,
        login,
        passwordHash,
      },
      true,
    );
    await this.userRepository.save(user);
    return user._id.toString();
  }
  async deleteUser(userId: string) {
    const user = await this.userRepository.findOneOrFail(userId);
    user.makeDeleted();
    await this.userRepository.save(user);
  }
  async registration(dto: CreateUserDto) {
    const { email, login, password } = dto;
    console.log(dto);
    await this.userRepository.checkLoginAndEmailAreUniqueOrFail({
      email,
      login,
    });
    const passwordHash: string =
      await this.bcryptService.generateHash(password);
    const confirmCode = crypto.randomUUID();
    const user = this.UserModel.createInstance(
      {
        email,
        login,
        passwordHash,
      },
      false,
      confirmCode,
    );
    await this.userRepository.save(user);
    this.emailService
      .sendConfirmationEmail(email, confirmCode)
      .catch((err) => console.error(err));
  }
}

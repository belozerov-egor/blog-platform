import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateUserDto } from '../../dto/create-user.dto';
import { UsersRepository } from '../../infrastructure/users.repisitory';
import { BcryptService } from '../../../auth/application/bcrypt.service';
import { InjectModel } from '@nestjs/mongoose';
import { User, type UserModelType } from '../../domain/user.entity';

export class CreateUserCommand extends Command<string> {
  constructor(public readonly dto: CreateUserDto) {
    super();
  }
}

@CommandHandler(CreateUserCommand)
export class CreateUserUseCase implements ICommandHandler<
  CreateUserCommand,
  string
> {
  constructor(
    @InjectModel(User.name) private UserModel: UserModelType,
    private readonly userRepository: UsersRepository,
    private readonly bcryptService: BcryptService,
  ) {}

  async execute({ dto }: CreateUserCommand): Promise<string> {
    const { email, login, password } = dto;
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
}

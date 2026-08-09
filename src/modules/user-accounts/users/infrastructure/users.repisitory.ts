import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument, type UserModelType } from '../domain/user.entity';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Extension } from '../../../../core/exceptions/domain-exceptions';

@Injectable()
export class UsersRepository {
  constructor(@InjectModel(User.name) private UserModel: UserModelType) {}
  async save(user: UserDocument): Promise<void> {
    await user.save();
  }
  async findOneOrFail(userId: string): Promise<UserDocument> {
    const user = await this.UserModel.findOne({
      _id: userId,
      deletedAt: null,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }
  async checkLoginAndEmailAreUniqueOrFail(dto: {
    login: string;
    email: string;
  }): Promise<void> {
    const users = await this.UserModel.find({
      deletedAt: null,
      $or: [{ login: dto.login }, { email: dto.email }],
    });

    if (users.length === 0) {
      return;
    }

    const errors: Extension[] = [];

    const isEmailAlreadyUsed = users.some((user) => user.email === dto.email);
    const isLoginAlreadyUsed = users.some((user) => user.login === dto.login);

    if (isEmailAlreadyUsed) {
      errors.push({
        message: 'email should be unique',
        field: 'email',
      });
    }

    if (isLoginAlreadyUsed) {
      errors.push({
        message: 'login should be unique',
        field: 'login',
      });
    }

    throw new BadRequestException({
      errorsMessages: errors,
    });
  }
  async findUserOrFail(loginOrEmail: string): Promise<UserDocument> {
    const user = await this.UserModel.findOne({
      $or: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
  async findUserByConfirmationCode(code: string): Promise<UserDocument> {
    const user = await this.UserModel.findOne({
      confirmationCode: code,
    });
    if (!user) {
      throw new BadRequestException('Confirmation code not found', 'code');
    }
    return user;
  }
}

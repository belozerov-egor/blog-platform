import { UserDocument } from '../../domain/user.entity';
import { OmitType } from '@nestjs/swagger';

export class UserViewModelDto {
  id: string;
  login: string;
  email: string;
  createdAt: Date;
  static mapToViewModel(user: UserDocument): UserViewModelDto {
    const dto = new UserViewModelDto();
    dto.id = user.id;
    dto.login = user.login;
    dto.email = user.email;
    dto.createdAt = user.createdAt;
    return dto;
  }
}

export class MeToViewModelDto extends OmitType(UserViewModelDto, [
  'id',
  'createdAt',
] as const) {
  userId: string;

  static mapToView(user: UserDocument): MeToViewModelDto {
    const dto = new MeToViewModelDto();

    dto.email = user.email;
    dto.login = user.login;
    dto.userId = user._id.toString();

    return dto;
  }
}

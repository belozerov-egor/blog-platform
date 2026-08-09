import { UsersRepository } from '../../../users/infrastructure/users.repisitory';
import { Injectable } from '@nestjs/common';
import { MeToViewModelDto } from '../../../users/api/view-dto/user-view-model.dto';

@Injectable()
export class AuthQueryRepository {
  constructor(private readonly usersRepository: UsersRepository) {}
  async me(userId: string): Promise<MeToViewModelDto> {
    const user = await this.usersRepository.findOneOrFail(userId);

    return MeToViewModelDto.mapToView(user);
  }
}

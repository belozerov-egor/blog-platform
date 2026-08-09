import { InjectModel } from '@nestjs/mongoose';
import { User, type UserModelType } from '../../domain/user.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserViewModelDto } from '../../api/view-dto/user-view-model.dto';
import { GetUserQueryParamsInputDto } from '../../api/input-dto/get-user-query-params.input-dto';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { QueryFilter } from 'mongoose';

@Injectable()
export class UsersQueryRepository {
  constructor(@InjectModel(User.name) private UserModel: UserModelType) {}

  async findUsers(
    query: GetUserQueryParamsInputDto,
  ): Promise<PaginatedViewDto<UserViewModelDto[]>> {
    const filter: QueryFilter<User> = {
      deletedAt: null,
    };
    if (query.searchLoginTerm) {
      filter.$or = filter.$or || [];
      filter.$or.push({
        login: { $regex: query.searchLoginTerm, $options: 'i' },
      });
    }

    if (query.searchEmailTerm) {
      filter.$or = filter.$or || [];
      filter.$or.push({
        email: { $regex: query.searchEmailTerm, $options: 'i' },
      });
    }
    const users = await this.UserModel.find(filter)
      .sort({ [query.sortBy]: query.sortDirection })
      .skip(query.calculateSkip())
      .limit(query.pageSize);
    const totalCount = await this.UserModel.countDocuments(filter);
    const items = users.map((user) => UserViewModelDto.mapToViewModel(user));
    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }

  async findOneOrFail(id: string): Promise<UserViewModelDto> {
    const user = await this.UserModel.findOne({ _id: id, deletedAt: null });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return UserViewModelDto.mapToViewModel(user);
  }
}

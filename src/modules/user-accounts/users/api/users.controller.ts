import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from '../application/users/users.service';
import { UsersQueryRepository } from '../infrastructure/query/users.query-repository';
import { GetUserQueryParamsInputDto } from './input-dto/get-user-query-params.input-dto';
import { PaginatedViewDto } from '../../../../core/dto/base.paginated.view-dto';
import { UserViewModelDto } from './view-dto/user-view-model.dto';
import { CreateUserInputDto } from './input-dto/create-user.input-dto';
import { BaseAuthGuard } from '../guards/basic/basic-auth.guard';
import { CommandBus } from '@nestjs/cqrs';
import { CreateUserCommand } from '../application/usecases/create-user.usecase';

@Controller('users')
@UseGuards(BaseAuthGuard)
class UsersController {
  constructor(
    private usersService: UsersService,
    private usersQueryRepository: UsersQueryRepository,
    private commandBus: CommandBus,
  ) {}
  @Get()
  async getUsers(
    @Query() query: GetUserQueryParamsInputDto,
  ): Promise<PaginatedViewDto<UserViewModelDto[]>> {
    return this.usersQueryRepository.findUsers(query);
  }
  @Post()
  async createUser(@Body() dto: CreateUserInputDto) {
    const userId = await this.commandBus.execute(new CreateUserCommand(dto));
    return this.usersQueryRepository.findOneOrFail(userId);
  }
  @Delete(':id')
  @HttpCode(204)
  async deleteUser(@Param('id') userId: string) {
    await this.usersService.deleteUser(userId);
  }
}

export default UsersController;

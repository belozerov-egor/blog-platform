import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { GetCommentQuery } from '../application/queries/get-comment.query';
import { ExtractUserFromRequest } from '../../../user-accounts/auth/guards/decorators/param/extract-user-from-request.decorator';
import { UserContextDto } from '../../../user-accounts/auth/guards/dto/user-context.dto';
import { JwtAuthGuard } from '../../../user-accounts/auth/guards/bearer/jwt-auth.guard';
import { UpdateCommentCommand } from '../application/usecases/update-comment.usecase';
import { CreateCommentInputDto } from './input-dto/create-comment.input-dto';
import { DeleteCommentCommand } from '../application/usecases/delete-comment.usecase';
import { LikeStatusInputDto } from '../../likes/api/input-dto/like-status.input-dto';
import { UpdateLikeCommand } from '../../likes/application/usecases/update-like.usecase';
import { LikeParentType } from '../../likes/domain/like.entity';
import { JwtOptionalAuthGuard } from '../../../user-accounts/auth/guards/bearer/jwt-optional-auth.guard';
import { ExtractUserIfExistsFromRequest } from '../../../user-accounts/auth/guards/decorators/param/extract-user-if-exists-from-request.decorator';

@Controller('comments')
export class CommentsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}
  @UseGuards(JwtOptionalAuthGuard)
  @Get(':id')
  async getComment(
    @Param('id') id: string,
    @ExtractUserIfExistsFromRequest() user: UserContextDto | null,
  ) {
    return await this.queryBus.execute(
      new GetCommentQuery(id, user ? user.userId : null),
    );
  }
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Put(':id')
  async updateComment(
    @Param('id') id: string,
    @Body() dto: CreateCommentInputDto,
    @ExtractUserFromRequest() user: UserContextDto,
  ): Promise<void> {
    await this.commandBus.execute(
      new UpdateCommentCommand(id, dto, user.userId),
    );
  }
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Delete(':id')
  async deleteComment(
    @Param('id') id: string,
    @ExtractUserFromRequest() user: UserContextDto,
  ): Promise<void> {
    await this.commandBus.execute(new DeleteCommentCommand(id, user.userId));
  }
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @Put(':id/like-status')
  async updateLikeStatus(
    @Param('id') id: string,
    @Body() dto: LikeStatusInputDto,
    @ExtractUserFromRequest() user: UserContextDto,
  ): Promise<void> {
    await this.commandBus.execute(
      new UpdateLikeCommand(
        LikeParentType.Comment,
        id,
        user.userId,
        user.userLogin,
        dto,
      ),
    );
  }
}

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CreatePostInputDto } from './input-dto/create-post.input-dto';
import { PostViewDto } from './view-dto/post-view.dto';
import { GetPostsQueryParamsInputDto } from './input-dto/get-post-query-params.input-dto';
import { PaginatedViewDto } from '../../../../core/dto/base.paginated.view-dto';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreatePostCommand } from '../application/usecases/create-post.usecase';
import { DeletePostCommand } from '../application/usecases/delete-post.usecase';
import { UpdatePostCommand } from '../application/usecases/update-post.usecase';
import { GetPostByIdQuery } from '../application/queries/get-post-by-id.query';
import { GetAllPostsQuery } from '../application/queries/get-all-posts.query';
import { CreateCommentCommand } from '../../comments/application/usecases/create-comment.usecase';
import { GetCommentQuery } from '../../comments/application/queries/get-comment.query';
import { CommentViewDto } from '../../comments/api/view-dto/comment.view-dto';
import { CreateCommentInputDto } from '../../comments/api/input-dto/create-comment.input-dto';
import { JwtAuthGuard } from '../../../user-accounts/auth/guards/bearer/jwt-auth.guard';
import { UserContextDto } from '../../../user-accounts/auth/guards/dto/user-context.dto';
import { ExtractUserFromRequest } from '../../../user-accounts/auth/guards/decorators/param/extract-user-from-request.decorator';
import { GetAllCommentsForPostQuery } from '../application/queries/get-all-comments-for-post.query';
import { GetCommentsQueryParamsInputDto } from '../../comments/api/input-dto/get-comments-query-params.input-dto';
import { JwtOptionalAuthGuard } from '../../../user-accounts/auth/guards/bearer/jwt-optional-auth.guard';
import { BaseAuthGuard } from '../../../user-accounts/users/guards/basic/basic-auth.guard';
import { ExtractUserIfExistsFromRequest } from '../../../user-accounts/auth/guards/decorators/param/extract-user-if-exists-from-request.decorator';
import { LikeStatusInputDto } from '../../likes/api/input-dto/like-status.input-dto';
import { UpdateLikeCommand } from '../../likes/application/usecases/update-like.usecase';
import { LikeParentType } from '../../likes/domain/like.entity';

@Controller('posts')
export class PostsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}
  @UseGuards(JwtOptionalAuthGuard)
  @Get()
  async getPosts(
    @Query() query: GetPostsQueryParamsInputDto,
    @ExtractUserIfExistsFromRequest() user: UserContextDto | null,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    return await this.queryBus.execute(
      new GetAllPostsQuery(query, user ? user.userId : null),
    );
  }
  @UseGuards(JwtOptionalAuthGuard)
  @Get(':id')
  async getPost(
    @Param('id') id: string,
    @ExtractUserIfExistsFromRequest() user: UserContextDto | null,
  ): Promise<PostViewDto> {
    return await this.queryBus.execute(
      new GetPostByIdQuery(id, user ? user.userId : null),
    );
  }
  @UseGuards(BaseAuthGuard)
  @Post()
  async createPost(@Body() postDto: CreatePostInputDto): Promise<PostViewDto> {
    const postId = await this.commandBus.execute(
      new CreatePostCommand(postDto),
    );
    return await this.queryBus.execute(new GetPostByIdQuery(postId, null));
  }
  @UseGuards(BaseAuthGuard)
  @Put(':id')
  @HttpCode(204)
  async updatePost(
    @Param('id') id: string,
    @Body() postDto: CreatePostInputDto,
  ): Promise<void> {
    await this.commandBus.execute(new UpdatePostCommand(id, postDto));
  }
  @UseGuards(BaseAuthGuard)
  @Delete(':id')
  @HttpCode(204)
  async deletePost(@Param('id') id: string): Promise<void> {
    await this.commandBus.execute(new DeletePostCommand(id));
  }
  @UseGuards(JwtAuthGuard)
  @Post(':id/comments')
  async createComment(
    @Param('id') postId: string,
    @Body() commentDto: CreateCommentInputDto,
    @ExtractUserFromRequest() user: UserContextDto,
  ): Promise<CommentViewDto> {
    const commentId = await this.commandBus.execute(
      new CreateCommentCommand({
        content: commentDto.content,
        commentatorInfo: user,
        postId,
      }),
    );
    return await this.queryBus.execute(
      new GetCommentQuery(commentId, user.userId),
    );
  }
  @UseGuards(JwtOptionalAuthGuard)
  @Get(':id/comments/')
  async getComment(
    @Param('id') postId: string,
    @Query() query: GetCommentsQueryParamsInputDto,
    @ExtractUserIfExistsFromRequest() user: UserContextDto | null,
  ): Promise<PaginatedViewDto<CommentViewDto[]>> {
    return await this.queryBus.execute(
      new GetAllCommentsForPostQuery(postId, query, user ? user.userId : null),
    );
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
        LikeParentType.Post,
        id,
        user.userId,
        user.userLogin,
        dto,
      ),
    );
  }
}

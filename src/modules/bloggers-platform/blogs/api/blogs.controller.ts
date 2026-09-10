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
import { PaginatedViewDto } from '../../../../core/dto/base.paginated.view-dto';
import { GetBlogsQueryParamsInputDto } from './input-dto/get-blogs-query-params.input-dto';
import { BlogsViewDto } from './view-dto/blogs.view-dto';
import { CreateBlogInputDto } from './input-dto/create-blog.input-dto';
import { PostViewDto } from '../../posts/api/view-dto/post-view.dto';
import { GetPostsQueryParamsInputDto } from '../../posts/api/input-dto/get-post-query-params.input-dto';
import { CreatePostForBlogInputDto } from '../../posts/api/input-dto/create-post-for-blog.input-dto';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateBlogCommand } from '../application/usecases/create-blog.usecase';
import { UpdateBlogCommand } from '../application/usecases/update-blog.usecase';
import { DeleteBlogCommand } from '../application/usecases/delete-blog.usecase';
import { GetBlogByIdQuery } from '../application/queries/get-blog-by-id.query';
import { GetAllBlogsQuery } from '../application/queries/get-all-blogs.quey';
import { CreatePostCommand } from '../../posts/application/usecases/create-post.usecase';
import { GetPostsForBlogQuery } from '../application/queries/get-posts-for-blog.query';
import { GetPostByIdQuery } from '../../posts/application/queries/get-post-by-id.query';
import { ExtractUserIfExistsFromRequest } from '../../../user-accounts/auth/guards/decorators/param/extract-user-if-exists-from-request.decorator';
import { UserContextDto } from '../../../user-accounts/auth/guards/dto/user-context.dto';
import { JwtOptionalAuthGuard } from '../../../user-accounts/auth/guards/bearer/jwt-optional-auth.guard';
import { BaseAuthGuard } from '../../../user-accounts/users/guards/basic/basic-auth.guard';

@Controller('blogs')
export class BlogsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}
  @Get()
  async getAll(
    @Query() query: GetBlogsQueryParamsInputDto,
  ): Promise<PaginatedViewDto<BlogsViewDto[]>> {
    return this.queryBus.execute(new GetAllBlogsQuery(query));
  }
  @Get(':id')
  async getById(@Param('id') id: string): Promise<BlogsViewDto> {
    return this.queryBus.execute(new GetBlogByIdQuery(id));
  }
  @UseGuards(JwtOptionalAuthGuard)
  @Get(':id/posts')
  async getBlogPosts(
    @Param('id') id: string,
    @Query() query: GetPostsQueryParamsInputDto,
    @ExtractUserIfExistsFromRequest() user: UserContextDto | null,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    return this.queryBus.execute(
      new GetPostsForBlogQuery(id, query, user ? user.userId : null),
    );
  }
  @UseGuards(BaseAuthGuard)
  @Post(':id/posts')
  async createPostForBlog(
    @Param('id') blogId: string,
    @Body() body: CreatePostForBlogInputDto,
  ): Promise<PostViewDto> {
    const postId = await this.commandBus.execute(
      new CreatePostCommand({ ...body, blogId }),
    );
    return this.queryBus.execute(new GetPostByIdQuery(postId, null));
  }
  @UseGuards(BaseAuthGuard)
  @Post()
  async create(@Body() body: CreateBlogInputDto): Promise<BlogsViewDto> {
    const id = await this.commandBus.execute(new CreateBlogCommand(body));
    return this.queryBus.execute(new GetBlogByIdQuery(id));
  }
  @UseGuards(BaseAuthGuard)
  @Put(':id')
  @HttpCode(204)
  async update(
    @Param('id') id: string,
    @Body() dto: CreateBlogInputDto,
  ): Promise<void> {
    await this.commandBus.execute(new UpdateBlogCommand(id, dto));
  }
  @UseGuards(BaseAuthGuard)
  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id') id: string): Promise<void> {
    await this.commandBus.execute(new DeleteBlogCommand(id));
  }
}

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
} from '@nestjs/common';
import { PaginatedViewDto } from '../../../../core/dto/base.paginated.view-dto';
import { GetBlogsQueryParamsInputDto } from './input-dto/get-blogs-query-params.input-dto';
import { BlogsViewDto } from './view-dto/blogs.view-dto';
import { BlogsQueryRepository } from '../infrastructure/query/blogs.query-repository';
import { BlogsService } from '../application/blogs.service';
import { CreateBlogInputDto } from './input-dto/create-blog.input-dto';
import { PostViewDto } from '../../posts/api/view-dto/post-view.dto';
import { GetPostsQueryParamsInputDto } from '../../posts/api/input-dto/get-post-query-params.input-dto';
import { PostQueryRepository } from '../../posts/infrastructure/qery/post.query-repository';
import { PostService } from '../../posts/application/post.service';
import { CreatePostForBlogInputDto } from '../../posts/api/input-dto/create-post-for-blog.input-dto';

@Controller('blogs')
export class BlogsController {
  constructor(
    private blogsQueryRepository: BlogsQueryRepository,
    private blogService: BlogsService,
    private postsQueryRepository: PostQueryRepository,
    private postService: PostService,
  ) {}
  @Get()
  async getAll(
    @Query() query: GetBlogsQueryParamsInputDto,
  ): Promise<PaginatedViewDto<BlogsViewDto[]>> {
    return this.blogsQueryRepository.getAll(query);
  }
  @Get(':id')
  async getById(@Param('id') id: string): Promise<BlogsViewDto> {
    return this.blogsQueryRepository.getByIdOrNotFoundFail(id);
  }
  @Get(':id/posts')
  async getBlogPosts(
    @Param('id') id: string,
    @Query() query: GetPostsQueryParamsInputDto,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    await this.blogsQueryRepository.getByIdOrNotFoundFail(id);
    return this.postsQueryRepository.getPostsForBlog(id, query);
  }
  @Post(':id/posts')
  async createPostForBlog(
    @Param('id') blogId: string,
    @Body() body: CreatePostForBlogInputDto,
  ): Promise<PostViewDto> {
    const postId = await this.postService.createPost({ ...body, blogId });
    return this.postsQueryRepository.getPostOrFail(postId);
  }
  @Post()
  async create(@Body() body: CreateBlogInputDto): Promise<BlogsViewDto> {
    const id = await this.blogService.create(body);
    return this.blogsQueryRepository.getByIdOrNotFoundFail(id);
  }
  @Put(':id')
  @HttpCode(204)
  async update(
    @Param('id') id: string,
    @Body() dto: CreateBlogInputDto,
  ): Promise<void> {
    const blogId = await this.blogService.update(id, dto);
    await this.blogsQueryRepository.getByIdOrNotFoundFail(blogId);
  }
  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id') id: string): Promise<void> {
    await this.blogService.deleteBlog(id);
  }
}

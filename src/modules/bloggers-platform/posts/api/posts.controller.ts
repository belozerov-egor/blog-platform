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
import { PostService } from '../application/post.service';
import { PostQueryRepository } from '../infrastructure/qery/post.query-repository';
import { PostRepository } from '../infrastructure/post.repository';
import { CreatePostDto } from '../dto/create-post.dto';
import { PostViewDto } from './view-dto/post-view.dto';
import { GetPostsQueryParamsInputDto } from './input-dto/get-post-query-params.input-dto';
import { PaginatedViewDto } from '../../../../core/dto/base.paginated.view-dto';

@Controller('posts')
export class PostsController {
  constructor(
    private postService: PostService,
    private postQueryRepository: PostQueryRepository,
    private postRepository: PostRepository,
  ) {}
  @Get()
  async getPosts(
    @Query() query: GetPostsQueryParamsInputDto,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    return await this.postQueryRepository.getPosts(query);
  }
  @Get(':id')
  async getPost(@Param('id') id: string): Promise<PostViewDto> {
    return await this.postQueryRepository.getPostOrFail(id);
  }
  @Post()
  async createPost(@Body() postDto: CreatePostDto): Promise<PostViewDto> {
    const postId = await this.postService.createPost(postDto);
    return await this.postQueryRepository.getPostOrFail(postId);
  }
  @Put(':id')
  @HttpCode(204)
  async updatePost(
    @Param('id') id: string,
    @Body() postDto: CreatePostDto,
  ): Promise<void> {
    await this.postService.updatePost(id, postDto);
  }
  @Delete(':id')
  @HttpCode(204)
  async deletePost(@Param('id') id: string): Promise<void> {
    await this.postService.deletePost(id);
  }
}

import { WithId } from 'mongodb';
import { PaginationAndSorting } from '../../core/types/pagination-and-sorting';
import { PostSortField } from '../routers/input/post-sort-field';
import { Post } from '../domain/post';
import { PostAttributes } from './dtos/post-attributes';
import { BlogsService } from '../../blogs/application/blogs.service';
import { PostsRepository } from '../repositories/posts.repository';
import { inject, injectable } from 'inversify';

@injectable()
export class PostsService {
  constructor(
    @inject(PostsRepository) private readonly postsRepository: PostsRepository,
    @inject(BlogsService) private readonly blogsService: BlogsService,
  ) {}
  async findMany(queryDto: PaginationAndSorting<PostSortField>): Promise<{
    items: WithId<Post>[];
    totalCount: number;
  }> {
    return this.postsRepository.findMany(queryDto);
  }
  async findByIdOrFail(id: string): Promise<WithId<Post>> {
    return this.postsRepository.findByIdOrFail(id);
  }
  async findForBlog(
    blogId: string,
    queryDto: PaginationAndSorting<PostSortField>,
  ): Promise<{
    items: WithId<Post>[];
    totalCount: number;
  }> {
    await this.blogsService.findByIdOrFail(blogId);
    return this.postsRepository.findForBlog(blogId, queryDto);
  }
  async create(dto: PostAttributes): Promise<string> {
    const blog = await this.blogsService.findByIdOrFail(dto.blogId);
    const newBlog: Post = {
      title: dto.title,
      content: dto.content,
      blogId: dto.blogId,
      shortDescription: dto.shortDescription,
      blogName: blog.name,
      createdAt: new Date(),
    };
    return this.postsRepository.create(newBlog);
  }
  async update(id: string, dto: PostAttributes): Promise<void> {
    await this.postsRepository.update(id, dto);
    return;
  }
  async delete(id: string): Promise<void> {
    await this.postsRepository.delete(id);
  }
}

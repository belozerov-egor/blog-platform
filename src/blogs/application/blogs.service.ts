import { BlogsQueryInput } from '../routers/input/blogs-query.input';
import { WithId } from 'mongodb';
import { BlogsRepository } from '../repositories/blogs.repository';
import { BlogAttributes } from './dtos/blog-attributes';
import { Blog } from '../domain/blog';
import { PostForBlogAttributes } from './dtos/post-for-blog-attributes';
import { Post } from '../../posts/domain/post';
import { PostsRepository } from '../../posts/repositories/posts.repository';
import { inject, injectable } from 'inversify';

@injectable()
export class BlogsService {
  constructor(
    @inject(PostsRepository) private readonly postsRepository: PostsRepository,
    @inject(BlogsRepository) private readonly blogsRepository: BlogsRepository,
  ) {}
  async findMany(queryDto: BlogsQueryInput): Promise<{
    items: WithId<Blog>[];
    totalCount: number;
  }> {
    return this.blogsRepository.findMany(queryDto);
  }
  async findByIdOrFail(id: string): Promise<WithId<Blog>> {
    return this.blogsRepository.findByIdOrFail(id);
  }
  async create(dto: BlogAttributes): Promise<string> {
    const newBlog: Blog = {
      name: dto.name,
      description: dto.description,
      websiteUrl: dto.websiteUrl,
      createdAt: new Date(),
      isMembership: false,
    };
    return this.blogsRepository.create(newBlog);
  }
  async update(id: string, dto: BlogAttributes): Promise<void> {
    await this.blogsRepository.update(id, dto);
    return;
  }
  async delete(id: string): Promise<void> {
    await this.blogsRepository.delete(id);
  }
  async createPost(id: string, dto: PostForBlogAttributes): Promise<string> {
    const blog = await this.blogsRepository.findByIdOrFail(id);
    const newPost: Post = {
      title: dto.title,
      shortDescription: dto.shortDescription,
      content: dto.content,
      blogId: id,
      blogName: blog.name,
      createdAt: new Date(),
    };
    return this.postsRepository.create(newPost);
  }
}

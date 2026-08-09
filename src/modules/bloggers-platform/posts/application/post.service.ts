import { Injectable } from '@nestjs/common';
import { CreatePostDto } from '../dto/create-post.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Post, type PostModelType } from '../domain/post.entity';
import { PostRepository } from '../infrastructure/post.repository';
import { BlogsQueryRepository } from '../../blogs/infrastructure/query/blogs.query-repository';

@Injectable()
export class PostService {
  constructor(
    @InjectModel(Post.name) private PostModel: PostModelType,
    private postRepository: PostRepository,
    private blogsQueryRepository: BlogsQueryRepository,
  ) {}
  async createPost(dto: CreatePostDto): Promise<string> {
    const blog = await this.blogsQueryRepository.getByIdOrNotFoundFail(
      dto.blogId,
    );
    const post = this.PostModel.createInstance({ ...dto, blogName: blog.name });
    await this.postRepository.save(post);
    return post._id.toString();
  }
  async updatePost(id: string, dto: CreatePostDto): Promise<void> {
    const post = await this.postRepository.getPostOrFail(id);
    post.update(dto);
    await this.postRepository.save(post);
  }
  async deletePost(id: string): Promise<void> {
    const post = await this.postRepository.getPostOrFail(id);
    post.makeDeleted();
    await this.postRepository.save(post);
  }
}

import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreatePostDto } from '../../dto/create-post.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Post, type PostModelType } from '../../domain/post.entity';
import { PostRepository } from '../../infrastructure/post.repository';
import { BlogsRepository } from '../../../blogs/infrastructure/blogs.repository';

export class CreatePostCommand extends Command<string> {
  constructor(public readonly dto: CreatePostDto) {
    super();
  }
}

@CommandHandler(CreatePostCommand)
export class CreatePostUseCase implements ICommandHandler<
  CreatePostCommand,
  string
> {
  constructor(
    @InjectModel(Post.name) private PostModel: PostModelType,
    private postRepository: PostRepository,
    private blogRepository: BlogsRepository,
  ) {}
  async execute(command: CreatePostCommand): Promise<string> {
    const blog = await this.blogRepository.findByIdOrFail(command.dto.blogId);
    const post = this.PostModel.createInstance({
      ...command.dto,
      blogName: blog.name,
    });
    await this.postRepository.save(post);
    return post._id.toString();
  }
}

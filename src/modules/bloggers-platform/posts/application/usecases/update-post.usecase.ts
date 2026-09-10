import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreatePostDto } from '../../dto/create-post.dto';
import { PostRepository } from '../../infrastructure/post.repository';

export class UpdatePostCommand extends Command<void> {
  constructor(
    public readonly id: string,
    public readonly dto: CreatePostDto,
  ) {
    super();
  }
}

@CommandHandler(UpdatePostCommand)
export class UpdatePostUseCase implements ICommandHandler<UpdatePostCommand> {
  constructor(private readonly postRepository: PostRepository) {}
  async execute(command: UpdatePostCommand): Promise<void> {
    const post = await this.postRepository.getPostOrFail(command.id);
    post.update(command.dto);
    await this.postRepository.save(post);
  }
}

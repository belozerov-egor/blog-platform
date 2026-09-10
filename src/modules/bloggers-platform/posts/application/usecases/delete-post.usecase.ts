import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PostRepository } from '../../infrastructure/post.repository';

export class DeletePostCommand extends Command<void> {
  constructor(public readonly postId: string) {
    super();
  }
}

@CommandHandler(DeletePostCommand)
export class DeletePostUseCase implements ICommandHandler<
  DeletePostCommand,
  void
> {
  constructor(private readonly postRepository: PostRepository) {}
  async execute(command: DeletePostCommand): Promise<void> {
    const post = await this.postRepository.getPostOrFail(command.postId);
    post.makeDeleted();
    await this.postRepository.save(post);
  }
}

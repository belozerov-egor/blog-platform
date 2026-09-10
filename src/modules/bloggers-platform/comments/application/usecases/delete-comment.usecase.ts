import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CommentsRepository } from '../../infrastructure/comments.repository';
import { ForbiddenException } from '@nestjs/common';

export class DeleteCommentCommand extends Command<void> {
  constructor(
    public readonly commentId: string,
    public readonly userId: string,
  ) {
    super();
  }
}

@CommandHandler(DeleteCommentCommand)
export class DeleteCommentUseCase implements ICommandHandler<DeleteCommentCommand> {
  constructor(private readonly commentsRepository: CommentsRepository) {}
  async execute(command: DeleteCommentCommand): Promise<void> {
    const comment = await this.commentsRepository.findByIdOrFail(
      command.commentId,
    );
    if (comment.commentatorInfo.userId !== command.userId) {
      throw new ForbiddenException();
    }
    comment.makeDeleted();
    await this.commentsRepository.save(comment);
  }
}

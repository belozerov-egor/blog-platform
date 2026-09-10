import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CommentsRepository } from '../../infrastructure/comments.repository';
import { ForbiddenException } from '@nestjs/common';
import { CreateCommentInputDto } from '../../api/input-dto/create-comment.input-dto';

export class UpdateCommentCommand extends Command<void> {
  constructor(
    public id: string,
    public dto: CreateCommentInputDto,
    public userId: string,
  ) {
    super();
  }
}

@CommandHandler(UpdateCommentCommand)
export class UpdateCommentUseCase implements ICommandHandler<
  UpdateCommentCommand,
  string
> {
  constructor(private readonly commentsRepository: CommentsRepository) {}
  async execute(command: UpdateCommentCommand): Promise<void> {
    const comment = await this.commentsRepository.findByIdOrFail(command.id);
    if (comment.commentatorInfo.userId !== command.userId) {
      throw new ForbiddenException();
    }
    comment.update(command.dto);
    await this.commentsRepository.save(comment);
  }
}

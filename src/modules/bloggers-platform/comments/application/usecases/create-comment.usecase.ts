import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CreateCommentDto } from '../../dto/create-comment.dto';
import { InjectModel } from '@nestjs/mongoose';
import { type CommentModelType } from '../../domain/comment.entity';
import { CommentsRepository } from '../../infrastructure/comments.repository';
import { Comment } from '../../domain/comment.entity';
import { PostRepository } from '../../../posts/infrastructure/post.repository';

export class CreateCommentCommand extends Command<string> {
  constructor(public dto: CreateCommentDto) {
    super();
  }
}

@CommandHandler(CreateCommentCommand)
export class CreateCommentUseCase implements ICommandHandler<
  CreateCommentCommand,
  string
> {
  constructor(
    @InjectModel(Comment.name) private CommentModel: CommentModelType,
    private commentRepository: CommentsRepository,
    private postRepository: PostRepository,
  ) {}
  async execute(command: CreateCommentCommand): Promise<string> {
    // пост должен существовать, иначе 404
    await this.postRepository.getPostOrFail(command.dto.postId);

    const comment = this.CommentModel.createInstance(command.dto);
    await this.commentRepository.save(comment);
    return comment._id.toString();
  }
}

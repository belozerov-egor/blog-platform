import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  Like,
  type LikeModelType,
  LikeParentType,
} from '../../domain/like.entity';
import { LikeStatusInputDto } from '../../api/input-dto/like-status.input-dto';
import { InjectModel } from '@nestjs/mongoose';
import { LikesRepository } from '../../infrastructure/likes.repository';
import { PostRepository } from '../../../posts/infrastructure/post.repository';
import { CommentsRepository } from '../../../comments/infrastructure/comments.repository';

export class UpdateLikeCommand extends Command<void> {
  constructor(
    public readonly parentType: LikeParentType,
    public readonly parentId: string,
    public readonly userId: string,
    public readonly login: string,
    public readonly dto: LikeStatusInputDto,
  ) {
    super();
  }
}

@CommandHandler(UpdateLikeCommand)
export class UpdateLikeUseCase implements ICommandHandler<UpdateLikeCommand> {
  constructor(
    @InjectModel(Like.name) private readonly likeModel: LikeModelType,
    private readonly likesRepository: LikesRepository,
    private readonly postRepository: PostRepository,
    private readonly commentsRepository: CommentsRepository,
  ) {}

  async execute(command: UpdateLikeCommand): Promise<void> {
    // родитель обязан существовать, иначе 404 и никаких лайков-сирот в базе
    if (command.parentType === LikeParentType.Post) {
      await this.postRepository.getPostOrFail(command.parentId);
    } else {
      await this.commentsRepository.findByIdOrFail(command.parentId);
    }

    const existing = await this.likesRepository.findByParentAndUser(
      command.parentId,
      command.userId,
    );

    if (!existing) {
      const like = this.likeModel.createInstance({
        parentType: command.parentType,
        parentId: command.parentId,
        userId: command.userId,
        login: command.login,
        status: command.dto.likeStatus,
      });

      await this.likesRepository.save(like);
      return;
    }

    existing.updateStatus(command.dto.likeStatus);
    await this.likesRepository.save(existing);
  }
}

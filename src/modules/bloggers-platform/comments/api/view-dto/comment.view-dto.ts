import { CommentDocument } from '../../domain/comment.entity';
import { LikesInfo } from '../../../likes/infrastructure/query/likes.query-repository';

export class CommentViewDto {
  content: string;
  commentatorInfo: {
    userId: string;
    userLogin: string;
  };
  createdAt: Date;
  id: string;
  likesInfo: LikesInfo;
  static mapToView(comment: CommentDocument, likes: LikesInfo): CommentViewDto {
    const dto = new CommentViewDto();
    dto.content = comment.content;
    dto.createdAt = comment.createdAt;
    dto.commentatorInfo = {
      userId: comment.commentatorInfo.userId,
      userLogin: comment.commentatorInfo.userLogin,
    };
    dto.id = comment.id;
    dto.likesInfo = likes;
    return dto;
  }
}

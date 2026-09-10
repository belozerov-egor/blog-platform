import { InjectModel } from '@nestjs/mongoose';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { QueryFilter } from 'mongoose';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Comment, type CommentModelType } from '../../domain/comment.entity';
import { CommentViewDto } from '../../api/view-dto/comment.view-dto';
import { GetCommentsQueryParamsInputDto } from '../../api/input-dto/get-comments-query-params.input-dto';
import { LikesQueryRepository } from '../../../likes/infrastructure/query/likes.query-repository';
import { LikeStatus } from '../../../likes/domain/like-status.enum';

@Injectable()
export class CommentsQueryRepository {
  constructor(
    @InjectModel(Comment.name) private CommentModel: CommentModelType,
    private readonly likesQueryRepository: LikesQueryRepository,
  ) {}
  async getAll(
    query: GetCommentsQueryParamsInputDto,
    postId: string,
    userId: string | null,
  ): Promise<PaginatedViewDto<CommentViewDto[]>> {
    const filter: QueryFilter<Comment> = {
      deletedAt: null,
      postId,
    };
    const comments = await this.CommentModel.find(filter)
      .sort({
        [query.sortBy]: query.sortDirection,
      })
      .skip(query.calculateSkip())
      .limit(query.pageSize);
    const commentsIds = comments.map((comment) => comment._id.toString());
    const likesMap = await this.likesQueryRepository.getLikesInfoMap(
      commentsIds,
      userId,
    );
    const totalCount = await this.CommentModel.countDocuments(filter);
    const items = comments.map((comment) => {
      const likes = likesMap.get(comment._id.toString()) ?? {
        likesCount: 0,
        dislikesCount: 0,
        myStatus: LikeStatus.None,
      };
      return CommentViewDto.mapToView(comment, likes);
    });
    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
  async getByIdOrNotFoundFail(
    id: string,
    userId: string | null,
  ): Promise<CommentViewDto> {
    const comment = await this.CommentModel.findOne({
      _id: id,
      deletedAt: null,
    });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    const likesMap = await this.likesQueryRepository.getLikesInfoMap(
      [id],
      userId,
    );
    const likes = likesMap.get(id) ?? {
      likesCount: 0,
      dislikesCount: 0,
      myStatus: LikeStatus.None,
    };

    return CommentViewDto.mapToView(comment, likes);
  }
}

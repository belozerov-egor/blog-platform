import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { CommentViewDto } from '../../api/view-dto/comment.view-dto';
import { CommentsQueryRepository } from '../../infrastructure/query/comments.query-repository';

export class GetCommentQuery extends Query<CommentViewDto> {
  constructor(
    public readonly id: string,
    public readonly userId: string | null,
  ) {
    super();
  }
}

@QueryHandler(GetCommentQuery)
export class GetCommentQueryHandler implements IQueryHandler<GetCommentQuery> {
  constructor(private commentsQueryRepository: CommentsQueryRepository) {}

  async execute(query: GetCommentQuery): Promise<CommentViewDto> {
    return this.commentsQueryRepository.getByIdOrNotFoundFail(
      query.id,
      query.userId,
    );
  }
}

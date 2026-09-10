import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { CommentViewDto } from '../../../comments/api/view-dto/comment.view-dto';
import { CommentsQueryRepository } from '../../../comments/infrastructure/query/comments.query-repository';
import { GetCommentsQueryParamsInputDto } from '../../../comments/api/input-dto/get-comments-query-params.input-dto';
import { PostRepository } from '../../infrastructure/post.repository';

export class GetAllCommentsForPostQuery extends Query<
  PaginatedViewDto<CommentViewDto[]>
> {
  constructor(
    public readonly postId: string,
    public readonly params: GetCommentsQueryParamsInputDto,
    public readonly userId: string | null,
  ) {
    super();
  }
}
@QueryHandler(GetAllCommentsForPostQuery)
export class GetAllCommentsForPostQueryHandler implements IQueryHandler<GetAllCommentsForPostQuery> {
  constructor(
    private readonly commentsQueryRepository: CommentsQueryRepository,
    private readonly postRepository: PostRepository,
  ) {}

  async execute(
    query: GetAllCommentsForPostQuery,
  ): Promise<PaginatedViewDto<CommentViewDto[]>> {
    // пост должен существовать, иначе 404, а не пустая страница
    await this.postRepository.getPostOrFail(query.postId);

    return this.commentsQueryRepository.getAll(
      query.params,
      query.postId,
      query.userId,
    );
  }
}

import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { PostViewDto } from '../../api/view-dto/post-view.dto';
import { GetPostsQueryParamsInputDto } from '../../api/input-dto/get-post-query-params.input-dto';
import { PostQueryRepository } from '../../infrastructure/qery/post.query-repository';

export class GetAllPostsQuery extends Query<PaginatedViewDto<PostViewDto[]>> {
  constructor(
    public readonly query: GetPostsQueryParamsInputDto,
    public readonly userId: string | null,
  ) {
    super();
  }
}

@QueryHandler(GetAllPostsQuery)
export class GetAllPostsQueryHandler implements IQueryHandler<GetAllPostsQuery> {
  constructor(private readonly postQueryRepository: PostQueryRepository) {}
  async execute({
    query,
    userId,
  }: GetAllPostsQuery): Promise<PaginatedViewDto<PostViewDto[]>> {
    return this.postQueryRepository.getPosts(query, userId);
  }
}

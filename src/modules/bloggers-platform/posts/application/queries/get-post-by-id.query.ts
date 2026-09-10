import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { PostViewDto } from '../../api/view-dto/post-view.dto';
import { PostQueryRepository } from '../../infrastructure/qery/post.query-repository';

export class GetPostByIdQuery extends Query<PostViewDto> {
  constructor(
    public readonly id: string,
    public readonly userId: string | null,
  ) {
    super();
  }
}

@QueryHandler(GetPostByIdQuery)
export class GetPostByIdQueryHandler implements IQueryHandler<GetPostByIdQuery> {
  constructor(private postQueryRepository: PostQueryRepository) {}

  async execute(query: GetPostByIdQuery): Promise<PostViewDto> {
    return this.postQueryRepository.getPostOrFail(query.id, query.userId);
  }
}

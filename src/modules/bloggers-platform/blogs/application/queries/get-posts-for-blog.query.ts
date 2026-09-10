import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { PostViewDto } from '../../../posts/api/view-dto/post-view.dto';
import { BlogsQueryRepository } from '../../infrastructure/query/blogs.query-repository';
import { PostQueryRepository } from '../../../posts/infrastructure/qery/post.query-repository';
import { GetPostsQueryParamsInputDto } from '../../../posts/api/input-dto/get-post-query-params.input-dto';

export class GetPostsForBlogQuery extends Query<
  PaginatedViewDto<PostViewDto[]>
> {
  constructor(
    public readonly blogId: string,
    public readonly query: GetPostsQueryParamsInputDto,
    public readonly userId: string | null,
  ) {
    super();
  }
}

@QueryHandler(GetPostsForBlogQuery)
export class GetPostsForBlogQueryHandler implements IQueryHandler<GetPostsForBlogQuery> {
  constructor(
    private readonly blogsQueryRepository: BlogsQueryRepository,
    private readonly postsQueryRepository: PostQueryRepository,
  ) {}

  async execute({
    blogId,
    query,
    userId,
  }: GetPostsForBlogQuery): Promise<PaginatedViewDto<PostViewDto[]>> {
    await this.blogsQueryRepository.getByIdOrNotFoundFail(blogId);
    return this.postsQueryRepository.getPostsForBlog(blogId, query, userId);
  }
}

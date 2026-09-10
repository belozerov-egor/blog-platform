import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { BlogsQueryRepository } from '../../infrastructure/query/blogs.query-repository';
import { BlogsViewDto } from '../../api/view-dto/blogs.view-dto';

export class GetBlogByIdQuery extends Query<BlogsViewDto> {
  constructor(public readonly blogId: string) {
    super();
  }
}

@QueryHandler(GetBlogByIdQuery)
export class GetBlogByIdQueryHandler implements IQueryHandler<
  GetBlogByIdQuery,
  BlogsViewDto
> {
  constructor(private readonly blogsQueryRepository: BlogsQueryRepository) {}
  async execute(query: GetBlogByIdQuery): Promise<BlogsViewDto> {
    return this.blogsQueryRepository.getByIdOrNotFoundFail(query.blogId);
  }
}

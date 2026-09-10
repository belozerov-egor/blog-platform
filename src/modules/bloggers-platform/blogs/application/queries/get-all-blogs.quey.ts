import { IQueryHandler, Query, QueryHandler } from '@nestjs/cqrs';
import { GetBlogsQueryParamsInputDto } from '../../api/input-dto/get-blogs-query-params.input-dto';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { BlogsViewDto } from '../../api/view-dto/blogs.view-dto';
import { BlogsQueryRepository } from '../../infrastructure/query/blogs.query-repository';

export class GetAllBlogsQuery extends Query<PaginatedViewDto<BlogsViewDto[]>> {
  constructor(public readonly query: GetBlogsQueryParamsInputDto) {
    super();
  }
}

@QueryHandler(GetAllBlogsQuery)
export class GetAllBlogsQueryHandler implements IQueryHandler<
  GetAllBlogsQuery,
  PaginatedViewDto<BlogsViewDto[]>
> {
  constructor(private readonly blogsQueryRepository: BlogsQueryRepository) {}
  async execute(
    query: GetAllBlogsQuery,
  ): Promise<PaginatedViewDto<BlogsViewDto[]>> {
    return this.blogsQueryRepository.getAll(query.query);
  }
}

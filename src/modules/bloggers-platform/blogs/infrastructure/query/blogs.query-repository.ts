import { Blog, type BlogModelType } from '../../domain/blog.entity';
import { InjectModel } from '@nestjs/mongoose';
import { BlogsViewDto } from '../../api/view-dto/blogs.view-dto';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { GetBlogsQueryParamsInputDto } from '../../api/input-dto/get-blogs-query-params.input-dto';
import { QueryFilter } from 'mongoose';
import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class BlogsQueryRepository {
  constructor(@InjectModel(Blog.name) private BlogModel: BlogModelType) {}
  async getAll(
    query: GetBlogsQueryParamsInputDto,
  ): Promise<PaginatedViewDto<BlogsViewDto[]>> {
    const filter: QueryFilter<Blog> = {
      deletedAt: null,
    };
    if (query.searchNameTerm) {
      filter.name = { $regex: query.searchNameTerm, $options: 'i' };
    }
    const blogs = await this.BlogModel.find(filter)
      .sort({
        [query.sortBy]: query.sortDirection,
      })
      .skip(query.calculateSkip())
      .limit(query.pageSize);
    const totalCount = await this.BlogModel.countDocuments(filter);
    const items = blogs.map((blog) => BlogsViewDto.mapToView(blog));
    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
  async getByIdOrNotFoundFail(id: string): Promise<BlogsViewDto> {
    const blog = await this.BlogModel.findOne({ _id: id, deletedAt: null });
    if (!blog) {
      throw new NotFoundException('blog not found');
    }
    return BlogsViewDto.mapToView(blog);
  }
}

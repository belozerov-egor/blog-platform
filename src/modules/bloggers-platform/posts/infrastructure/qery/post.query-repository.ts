import { PostViewDto } from '../../api/view-dto/post-view.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Post, type PostModelType } from '../../domain/post.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { GetPostsQueryParamsInputDto } from '../../api/input-dto/get-post-query-params.input-dto';
import { QueryFilter } from 'mongoose';

@Injectable()
export class PostQueryRepository {
  constructor(@InjectModel(Post.name) private PostModel: PostModelType) {}
  async getPosts(
    query: GetPostsQueryParamsInputDto,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    const filter: QueryFilter<Post> = {
      deletedAt: null,
    };
    const posts = await this.PostModel.find(filter)
      .sort({
        [query.sortBy]: query.sortDirection,
      })
      .skip(query.calculateSkip())
      .limit(query.pageSize);
    const totalCount = await this.PostModel.countDocuments(filter);
    const items = posts.map((post) => PostViewDto.mapToView(post));
    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
  async getPostsForBlog(
    blogId: string,
    query: GetPostsQueryParamsInputDto,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    const filter: QueryFilter<Post> = { deletedAt: null, blogId: blogId };
    const posts = await this.PostModel.find(filter)
      .sort({ [query.sortBy]: query.sortDirection })
      .skip(query.calculateSkip())
      .limit(query.pageSize);
    const totalCount = await this.PostModel.countDocuments(filter);
    const items = posts.map((post) => PostViewDto.mapToView(post));
    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
  async getPostOrFail(id: string): Promise<PostViewDto> {
    const post = await this.PostModel.findOne({ _id: id, deletedAt: null });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return PostViewDto.mapToView(post);
  }
}

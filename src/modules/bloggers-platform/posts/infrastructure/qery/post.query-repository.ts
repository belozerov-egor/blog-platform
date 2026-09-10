import { PostViewDto } from '../../api/view-dto/post-view.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Post, type PostModelType } from '../../domain/post.entity';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { GetPostsQueryParamsInputDto } from '../../api/input-dto/get-post-query-params.input-dto';
import { QueryFilter } from 'mongoose';
import { LikesQueryRepository } from '../../../likes/infrastructure/query/likes.query-repository';
import { LikeStatus } from '../../../likes/domain/like-status.enum';

@Injectable()
export class PostQueryRepository {
  constructor(
    @InjectModel(Post.name) private PostModel: PostModelType,
    private likesQueryRepository: LikesQueryRepository,
  ) {}
  async getPosts(
    query: GetPostsQueryParamsInputDto,
    userId: string | null,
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
    const postsIds = posts.map((post) => post._id.toString());
    const [likesMap, newestLikesMap] = await Promise.all([
      this.likesQueryRepository.getLikesInfoMap(postsIds, userId),
      this.likesQueryRepository.getNewestLikesMap(postsIds),
    ]);

    const items = posts.map((post) => {
      const likesInfo = likesMap.get(post.id) ?? {
        likesCount: 0,
        dislikesCount: 0,
        myStatus: LikeStatus.None,
      };

      const newestLikes = newestLikesMap.get(post.id) ?? [];

      return PostViewDto.mapToView(post, {
        ...likesInfo,
        newestLikes,
      });
    });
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
    userId: string | null,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    const filter: QueryFilter<Post> = { deletedAt: null, blogId: blogId };
    const posts = await this.PostModel.find(filter)
      .sort({ [query.sortBy]: query.sortDirection })
      .skip(query.calculateSkip())
      .limit(query.pageSize);
    const totalCount = await this.PostModel.countDocuments(filter);
    const postsIds = posts.map((post) => post._id.toString());
    const [likesMap, newestLikesMap] = await Promise.all([
      this.likesQueryRepository.getLikesInfoMap(postsIds, userId),
      this.likesQueryRepository.getNewestLikesMap(postsIds),
    ]);

    const items = posts.map((post) => {
      const likesInfo = likesMap.get(post.id) ?? {
        likesCount: 0,
        dislikesCount: 0,
        myStatus: LikeStatus.None,
      };

      const newestLikes = newestLikesMap.get(post.id) ?? [];

      return PostViewDto.mapToView(post, {
        ...likesInfo,
        newestLikes,
      });
    });
    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
  async getPostOrFail(id: string, userId: string | null): Promise<PostViewDto> {
    const post = await this.PostModel.findOne({ _id: id, deletedAt: null });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    const [likesMap, newestLikesMap] = await Promise.all([
      this.likesQueryRepository.getLikesInfoMap([id], userId),
      this.likesQueryRepository.getNewestLikesMap([id]),
    ]);

    const likesInfo = likesMap.get(id)!;
    const newestLikes = newestLikesMap.get(id)!;

    return PostViewDto.mapToView(post, {
      ...likesInfo,
      newestLikes,
    });
  }
}

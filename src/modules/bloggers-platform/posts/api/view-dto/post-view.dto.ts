import { PostDocument } from '../../domain/post.entity';
import { ExtendedLikesInfo } from '../../../likes/infrastructure/query/likes.query-repository';

export class PostViewDto {
  title: string;
  shortDescription: string;
  content: string;
  blogId: string;
  blogName: string;
  createdAt: Date;
  id: string;
  extendedLikesInfo: ExtendedLikesInfo;
  static mapToView(post: PostDocument, likes: ExtendedLikesInfo): PostViewDto {
    const dto = new PostViewDto();
    dto.title = post.title;
    dto.shortDescription = post.shortDescription;
    dto.content = post.content;
    dto.blogId = post.blogId;
    dto.blogName = post.blogName;
    dto.createdAt = post.createdAt;
    dto.id = post.id;
    dto.extendedLikesInfo = likes;
    return dto;
  }
}

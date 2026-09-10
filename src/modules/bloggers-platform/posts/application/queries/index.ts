import { GetPostByIdQueryHandler } from './get-post-by-id.query';
import { GetAllPostsQueryHandler } from './get-all-posts.query';
import { GetAllCommentsForPostQueryHandler } from './get-all-comments-for-post.query';

export const PostQueryHandlers = [
  GetPostByIdQueryHandler,
  GetAllPostsQueryHandler,
  GetAllCommentsForPostQueryHandler,
];

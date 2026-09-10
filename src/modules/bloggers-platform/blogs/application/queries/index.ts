import { GetAllBlogsQueryHandler } from './get-all-blogs.quey';
import { GetBlogByIdQueryHandler } from './get-blog-by-id.query';
import { GetPostsForBlogQueryHandler } from './get-posts-for-blog.query';

export const BlogsQueryHandlers = [
  GetAllBlogsQueryHandler,
  GetBlogByIdQueryHandler,
  GetPostsForBlogQueryHandler,
];

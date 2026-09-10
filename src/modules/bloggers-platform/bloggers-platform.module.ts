import { Module } from '@nestjs/common';
import { BlogsController } from './blogs/api/blogs.controller';
import { PostsController } from './posts/api/posts.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Blog, BlogSchema } from './blogs/domain/blog.entity';
import { BlogsQueryRepository } from './blogs/infrastructure/query/blogs.query-repository';
import { BlogsRepository } from './blogs/infrastructure/blogs.repository';
import { PostQueryRepository } from './posts/infrastructure/qery/post.query-repository';
import { PostRepository } from './posts/infrastructure/post.repository';
import { Post, PostSchema } from './posts/domain/post.entity';
import { BlogsCommandHandlers } from './blogs/application/usecases';
import { BlogsQueryHandlers } from './blogs/application/queries';
import { PostUseCases } from './posts/application/usecases';
import { PostQueryHandlers } from './posts/application/queries';
import { CommentsController } from './comments/api/comments.controller';
import { CommentsCommandHandlers } from './comments/application/usecases';
import { Comment, CommentSchema } from './comments/domain/comment.entity';
import { CommentsQueryRepository } from './comments/infrastructure/query/comments.query-repository';
import { CommentsRepository } from './comments/infrastructure/comments.repository';
import { CommentsQueryHandlers } from './comments/application/queries';
import { LikesUseCases } from './likes/application/usecases';
import { Like, LikeSchema } from './likes/domain/like.entity';
import { LikesRepository } from './likes/infrastructure/likes.repository';
import { LikesQueryRepository } from './likes/infrastructure/query/likes.query-repository';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Blog.name, schema: BlogSchema },
      { name: Post.name, schema: PostSchema },
      { name: Comment.name, schema: CommentSchema },
      { name: Like.name, schema: LikeSchema },
    ]),
  ],
  controllers: [BlogsController, PostsController, CommentsController],
  providers: [
    BlogsQueryRepository,
    BlogsRepository,
    PostRepository,
    PostQueryRepository,
    CommentsQueryRepository,
    CommentsRepository,
    LikesRepository,
    LikesQueryRepository,
    ...BlogsCommandHandlers,
    ...BlogsQueryHandlers,
    ...PostUseCases,
    ...PostQueryHandlers,
    ...CommentsCommandHandlers,
    ...CommentsQueryHandlers,
    ...LikesUseCases,
  ],
})
export class BloggersPlatformModule {}

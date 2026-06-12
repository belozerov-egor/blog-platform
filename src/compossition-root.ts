import { UsersQueryRepository } from './users/repositories/users.query.repository';
import { UsersRepository } from './users/repositories/users.repository';
import { UsersService } from './users/application/user.service';
import { BcryptService } from './auth/application/bcrypt.service';
import { AuthService } from './auth/application/auth.service';
import { PostsRepository } from './posts/repositories/posts.repository';
import { PostsService } from './posts/application/posts.service';
import { BlogsService } from './blogs/application/blogs.service';
import { BlogsRepository } from './blogs/repositories/blogs.repository';
import { CommentsQueryRepository } from './comments/repositories/comments.query.repository';
import { CommentsRepository } from './comments/repositories/comments.repository';
import { CommentsService } from './comments/application/comments.service';
import { JwtService } from './auth/application/jwt.service';
import { DevicesRepository } from './security/repositories/devices.repository';
import { DevicesQueryRepository } from './security/repositories/devices.query.repository';
import { SecurityService } from './security/application/security.service';
import { ApiCallLogRepository } from './rate-limit/repositories/api-call-log.repository';

export const usersQueryRepository = new UsersQueryRepository();
export const usersRepository = new UsersRepository();
export const bcryptService = new BcryptService();
export const commentsQueryRepository = new CommentsQueryRepository();
export const commentsRepository = new CommentsRepository();
export const blogsRepository = new BlogsRepository();
export const jwtService = new JwtService();
export const devicesRepository = new DevicesRepository();
export const devicesQueryRepository = new DevicesQueryRepository();
export const apiCallLogRepository = new ApiCallLogRepository();
export const postsRepository = new PostsRepository(blogsRepository);
export const securityService = new SecurityService(devicesRepository);

export const blogsService = new BlogsService(postsRepository, blogsRepository);
export const postsService = new PostsService(postsRepository, blogsService);

export const usersService = new UsersService(
  usersRepository,
  usersQueryRepository,
  bcryptService,
);
export const authService = new AuthService(
  bcryptService,
  usersRepository,
  usersQueryRepository,
  usersService,
  jwtService,
  securityService,
);
export const commentsService = new CommentsService(
  postsService,
  commentsRepository,
  commentsQueryRepository,
  postsRepository,
);

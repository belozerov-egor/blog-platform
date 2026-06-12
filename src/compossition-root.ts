import 'reflect-metadata';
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
import { Container } from 'inversify';

const container: Container = new Container();

container
  .bind<UsersQueryRepository>(UsersQueryRepository)
  .to(UsersQueryRepository);
container.bind<UsersRepository>(UsersRepository).to(UsersRepository);
container.bind<BcryptService>(BcryptService).to(BcryptService);
container.bind<UsersService>(UsersService).to(UsersService);
container.bind<AuthService>(AuthService).to(AuthService);
container.bind<PostsRepository>(PostsRepository).to(PostsRepository);
container.bind<PostsService>(PostsService).to(PostsService);
container.bind<BlogsService>(BlogsService).to(BlogsService);
container.bind<BlogsRepository>(BlogsRepository).to(BlogsRepository);
container
  .bind<CommentsQueryRepository>(CommentsQueryRepository)
  .to(CommentsQueryRepository);
container.bind<CommentsRepository>(CommentsRepository).to(CommentsRepository);
container.bind<CommentsService>(CommentsService).to(CommentsService);
container.bind<JwtService>(JwtService).to(JwtService);
container.bind<DevicesRepository>(DevicesRepository).to(DevicesRepository);
container
  .bind<DevicesQueryRepository>(DevicesQueryRepository)
  .to(DevicesQueryRepository);
container.bind<SecurityService>(SecurityService).to(SecurityService);
container
  .bind<ApiCallLogRepository>(ApiCallLogRepository)
  .to(ApiCallLogRepository);

export const authService = container.get<AuthService>(AuthService);
export const blogsService = container.get<BlogsService>(BlogsService);
export const postsService = container.get<PostsService>(PostsService);
export const usersService = container.get<UsersService>(UsersService);
export const securityService = container.get<SecurityService>(SecurityService);
export const blogsRepository = container.get<BlogsRepository>(BlogsRepository);
export const commentsService = container.get<CommentsService>(CommentsService);
export const jwtService = container.get<JwtService>(JwtService);
export const apiCallLogRepository =
  container.get<ApiCallLogRepository>(ApiCallLogRepository);
export const devicesQueryRepository = container.get<DevicesQueryRepository>(
  DevicesQueryRepository,
);

import { CreateBlogUseCase } from './create-blog.usecase';
import { UpdateBlogUseCase } from './update-blog.usecase';
import { DeleteBlogUseCase } from './delete-blog.usecase';

export const BlogsCommandHandlers = [
  CreateBlogUseCase,
  UpdateBlogUseCase,
  DeleteBlogUseCase,
];

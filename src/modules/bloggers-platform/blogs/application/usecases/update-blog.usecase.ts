import { CreateBlogDto } from '../../dto/create-blog.dto';
import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BlogsRepository } from '../../infrastructure/blogs.repository';

export class UpdateBlogCommand extends Command<string> {
  constructor(
    public id: string,
    public dto: CreateBlogDto,
  ) {
    super();
  }
}
@CommandHandler(UpdateBlogCommand)
export class UpdateBlogUseCase implements ICommandHandler<
  UpdateBlogCommand,
  string
> {
  constructor(private blogRepository: BlogsRepository) {}
  async execute(command: UpdateBlogCommand): Promise<string> {
    const blog = await this.blogRepository.findByIdOrFail(command.id);
    blog.update(command.dto);
    await this.blogRepository.save(blog);
    return blog._id.toString();
  }
}

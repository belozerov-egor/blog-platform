import { Blog, type BlogModelType } from '../../domain/blog.entity';
import { InjectModel } from '@nestjs/mongoose';
import { BlogsRepository } from '../../infrastructure/blogs.repository';
import { CreateBlogDto } from '../../dto/create-blog.dto';
import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';

export class CreateBlogCommand extends Command<string> {
  constructor(public dto: CreateBlogDto) {
    super();
  }
}

@CommandHandler(CreateBlogCommand)
export class CreateBlogUseCase implements ICommandHandler<
  CreateBlogCommand,
  string
> {
  constructor(
    @InjectModel(Blog.name)
    private BlogModel: BlogModelType,
    private blogRepository: BlogsRepository,
  ) {}
  async execute(command: CreateBlogCommand): Promise<string> {
    const blog = this.BlogModel.createInstance(command.dto);
    await this.blogRepository.save(blog);
    return blog._id.toString();
  }
}

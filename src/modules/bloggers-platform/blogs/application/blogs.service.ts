import { Injectable } from '@nestjs/common';
import { Blog, type BlogModelType } from '../domain/blog.entity';
import { CreateBlogDto } from '../dto/create-blog.dto';
import { BlogsRepository } from '../infrastructure/blogs.repository';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class BlogsService {
  constructor(
    @InjectModel(Blog.name)
    private BlogModel: BlogModelType,
    private blogRepository: BlogsRepository,
  ) {}
  async create(dto: CreateBlogDto): Promise<string> {
    const blog = this.BlogModel.createInstance(dto);
    await this.blogRepository.save(blog);
    return blog._id.toString();
  }
  async update(id: string, dto: CreateBlogDto): Promise<string> {
    const blog = await this.blogRepository.findByIdOrFail(id);
    blog.update(dto);
    await this.blogRepository.save(blog);
    return blog._id.toString();
  }
  async deleteBlog(id: string): Promise<void> {
    const blog = await this.blogRepository.findByIdOrFail(id);
    blog.makeDeleted();
    await this.blogRepository.save(blog);
  }
}

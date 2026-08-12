import { Matches } from 'class-validator';
import { CreateBlogDto } from '../../dto/create-blog.dto';
import { IsStringWithTrim } from '../../../../../core/decorators/validation/is-string-with-trim';

const websiteUrlPattern =
  /^https:\/\/([a-zA-Z0-9_-]+\.)+[a-zA-Z0-9_-]+(\/[a-zA-Z0-9_-]+)*\/?$/;

export class CreateBlogInputDto implements CreateBlogDto {
  @IsStringWithTrim(1, 15)
  name: string;

  @IsStringWithTrim(1, 500)
  description: string;

  @IsStringWithTrim(1, 100)
  @Matches(websiteUrlPattern)
  websiteUrl: string;
}

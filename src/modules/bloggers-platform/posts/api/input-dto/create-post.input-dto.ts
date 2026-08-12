import { IsMongoId } from 'class-validator';
import { CreatePostDto } from '../../dto/create-post.dto';
import { IsStringWithTrim } from '../../../../../core/decorators/validation/is-string-with-trim';

export class CreatePostInputDto implements CreatePostDto {
  @IsStringWithTrim(1, 30)
  title: string;

  @IsStringWithTrim(1, 100)
  shortDescription: string;

  @IsStringWithTrim(1, 1000)
  content: string;

  @IsMongoId()
  blogId: string;
}

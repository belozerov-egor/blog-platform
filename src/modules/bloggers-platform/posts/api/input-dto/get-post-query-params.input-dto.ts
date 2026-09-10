import { BaseQueryParams } from '../../../../../core/dto/base.query-params.input-dto';
import { PostSortField } from './post-sort-by';
import { IsEnum, IsOptional } from 'class-validator';

export class GetPostsQueryParamsInputDto extends BaseQueryParams {
  // без декораторов whitelist в ValidationPipe вырежет поле вместе с дефолтом
  @IsOptional()
  @IsEnum(PostSortField)
  sortBy: PostSortField = PostSortField.CreatedAt;
}

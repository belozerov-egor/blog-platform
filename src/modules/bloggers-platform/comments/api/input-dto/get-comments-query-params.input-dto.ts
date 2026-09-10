import { BaseQueryParams } from '../../../../../core/dto/base.query-params.input-dto';
import { CommentsSortBy } from './comments-sort-by';
import { IsEnum, IsOptional } from 'class-validator';

export class GetCommentsQueryParamsInputDto extends BaseQueryParams {
  // без декораторов whitelist в ValidationPipe вырежет поле вместе с дефолтом
  @IsOptional()
  @IsEnum(CommentsSortBy)
  sortBy: CommentsSortBy = CommentsSortBy.CreatedAt;
}

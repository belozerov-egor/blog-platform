import { BaseQueryParams } from '../../../../../core/dto/base.query-params.input-dto';
import { PostSortField } from './post-sort-by';

export class GetPostsQueryParamsInputDto extends BaseQueryParams {
  sortBy: PostSortField = PostSortField.CreatedAt;
}

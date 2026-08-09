import { BaseQueryParams } from '../../../../../core/dto/base.query-params.input-dto';
import { UserSortField } from './user-sort-by';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class GetUserQueryParamsInputDto extends BaseQueryParams {
  @IsOptional()
  @IsEnum(UserSortField)
  sortBy: UserSortField = UserSortField.CreatedAt;
  @IsString()
  @IsOptional()
  searchLoginTerm: string | null = null;
  @IsString()
  @IsOptional()
  searchEmailTerm: string | null = null;
}

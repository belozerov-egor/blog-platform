import { IsEnum } from 'class-validator';
import { LikeStatus } from '../../domain/like-status.enum';

export class LikeStatusInputDto {
  @IsEnum(LikeStatus)
  likeStatus: LikeStatus;
}

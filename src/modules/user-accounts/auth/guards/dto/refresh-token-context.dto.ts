import { UserContextDto } from './user-context.dto';

export class RefreshTokenContextDto extends UserContextDto {
  deviceId: string;
}

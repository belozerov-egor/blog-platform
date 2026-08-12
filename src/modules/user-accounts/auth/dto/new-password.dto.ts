import { IsStringWithTrim } from '../../../../core/decorators/validation/is-string-with-trim';
import { IsString } from 'class-validator';
import { Trim } from '../../../../core/decorators/transform/trim';

export class NewPasswordDto {
  @IsStringWithTrim(6, 20)
  newPassword: string;
  @IsString()
  @Trim()
  recoveryCode: string;
}

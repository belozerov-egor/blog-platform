import { IsEmail, IsString, Matches } from 'class-validator';
import { Trim } from '../../../../core/decorators/transform/trim';

export class RegistrationEmailResandingDto {
  @IsString()
  @Trim()
  @IsEmail()
  @Matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
  email: string;
}

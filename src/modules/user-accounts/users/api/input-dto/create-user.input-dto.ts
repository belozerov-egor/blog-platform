import { CreateUserDto } from '../../dto/create-user.dto';
import { IsStringWithTrim } from '../../../../../core/decorators/validation/is-string-with-trim';
import { loginConstraints } from '../../domain/user.entity';
import { IsEmail, IsString, Matches } from 'class-validator';
import { Trim } from '../../../../../core/decorators/transform/trim';

export class CreateUserInputDto implements CreateUserDto {
  @IsStringWithTrim(loginConstraints.minLength, loginConstraints.maxLength)
  @Matches(/^[a-zA-Z0-9_-]*$/)
  login: string;
  @IsString()
  @Trim()
  @IsEmail()
  @Matches(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)
  email: string;

  @IsStringWithTrim(6, 20)
  password: string;
}

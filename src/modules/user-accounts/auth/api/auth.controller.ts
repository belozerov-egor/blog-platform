import { AuthService } from '../application/auth.service';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from '../../users/application/users/users.service';
import { LocalAuthGuard } from '../guards/local/local-auth.guard';
import { ExtractUserFromRequest } from '../guards/decorators/param/extract-user-from-request.decorator';
import { UserContextDto } from '../guards/dto/user-context.dto';
import { MeToViewModelDto } from '../../users/api/view-dto/user-view-model.dto';
import { AuthQueryRepository } from '../infrastructure/query/auth.query-repository';
import { JwtAuthGuard } from '../guards/bearer/jwt-auth.guard';
import { CreateUserInputDto } from '../../users/api/input-dto/create-user.input-dto';
import { RegistrationConfirmationDto } from '../dto/registration-confirmation.dto';
import { Throttle } from '@nestjs/throttler';
import { RegistrationEmailResandingDto } from '../dto/registration-email-resanding.dto';
import { PasswordRecoveryDto } from '../dto/password-recovery.dto';
import { NewPasswordDto } from '../dto/new-password.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private usersService: UsersService,
    private authService: AuthService,
    private authQueryRepository: AuthQueryRepository,
  ) {}
  @Post('login')
  @HttpCode(200)
  @UseGuards(LocalAuthGuard)
  login(@ExtractUserFromRequest() user: UserContextDto): {
    accessToken: string;
  } {
    return this.authService.login(user.userId, user.userLogin);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(
    @ExtractUserFromRequest() user: UserContextDto,
  ): Promise<MeToViewModelDto> {
    return this.authQueryRepository.me(user.userId);
  }
  @HttpCode(204)
  @Post('registration')
  registration(@Body() dto: CreateUserInputDto) {
    return this.usersService.registration(dto);
  }
  @Throttle({ default: { limit: 5, ttl: 10_000 } })
  @HttpCode(204)
  @Post('registration-confirmation')
  registrationConfirmation(@Body() dto: RegistrationConfirmationDto) {
    return this.authService.registrationConfirmation(dto.code);
  }
  @Throttle({ default: { limit: 5, ttl: 10_000 } })
  @HttpCode(204)
  @Post('registration-email-resending')
  registrationEmailResanding(@Body() dto: RegistrationEmailResandingDto) {
    return this.authService.registrationEmailResanding(dto.email);
  }
  @Throttle({ default: { limit: 5, ttl: 10_000 } })
  @HttpCode(204)
  @Post('password-recovery')
  passwordRecovery(@Body() dto: PasswordRecoveryDto) {
    return this.authService.passwordRecovery(dto.email);
  }
  @Throttle({ default: { limit: 5, ttl: 10_000 } })
  @HttpCode(204)
  @Post('new-password')
  newPassword(@Body() dto: NewPasswordDto) {
    return this.authService.newPassword(dto.recoveryCode, dto.newPassword);
  }
}

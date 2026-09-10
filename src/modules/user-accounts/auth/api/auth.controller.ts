import { AuthService } from '../application/auth.service';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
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
import { SkipThrottle, ThrottlerGuard } from '@nestjs/throttler';
import { RegistrationEmailResandingDto } from '../dto/registration-email-resanding.dto';
import { PasswordRecoveryDto } from '../dto/password-recovery.dto';
import { NewPasswordDto } from '../dto/new-password.dto';
import { type Response, type Request } from 'express';
import { RefreshTokenGuard } from '../guards/refresh/refresh-token.guard';
import { ExtractSessionFromRequest } from '../guards/decorators/param/extract-session-from-request.decorator';
import { RefreshTokenContextDto } from '../guards/dto/refresh-token-context.dto';

//ограничение по ip действует на все ручки контроллера (лимит задан в ThrottlerModule),
//кроме помеченных @SkipThrottle()
@UseGuards(ThrottlerGuard)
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
  async login(
    @ExtractUserFromRequest() user: UserContextDto,
    @Res({ passthrough: true }) res: Response,
    @Req() req: Request,
  ): Promise<{ accessToken: string }> {
    const userAgent = req.headers['user-agent'] ?? '';
    const userIp = req.ip ?? '';
    const { accessToken, refreshToken } = await this.authService.login(
      user.userId,
      user.userLogin,
      userIp,
      userAgent,
    );

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });

    return { accessToken };
  }

  @SkipThrottle()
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
  @HttpCode(204)
  @Post('registration-confirmation')
  registrationConfirmation(@Body() dto: RegistrationConfirmationDto) {
    return this.authService.registrationConfirmation(dto.code);
  }
  @HttpCode(204)
  @Post('registration-email-resending')
  registrationEmailResanding(@Body() dto: RegistrationEmailResandingDto) {
    return this.authService.registrationEmailResanding(dto.email);
  }
  @HttpCode(204)
  @Post('password-recovery')
  passwordRecovery(@Body() dto: PasswordRecoveryDto) {
    return this.authService.passwordRecovery(dto.email);
  }
  @HttpCode(204)
  @Post('new-password')
  newPassword(@Body() dto: NewPasswordDto) {
    return this.authService.newPassword(dto.recoveryCode, dto.newPassword);
  }
  @SkipThrottle()
  @HttpCode(204)
  @UseGuards(RefreshTokenGuard)
  @Post('logout')
  logout(@ExtractSessionFromRequest() session: RefreshTokenContextDto) {
    return this.authService.logout(session.userId, session.deviceId);
  }
  @SkipThrottle()
  @HttpCode(200)
  @UseGuards(RefreshTokenGuard)
  @Post('refresh-token')
  async refreshToken(
    @ExtractSessionFromRequest() session: RefreshTokenContextDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ accessToken: string }> {
    const { accessToken, refreshToken } = await this.authService.refreshToken(
      session.userId,
      session.userLogin,
      session.deviceId,
    );
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
    });
    return { accessToken };
  }
}

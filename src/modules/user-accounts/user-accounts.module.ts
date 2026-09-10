import { Module } from '@nestjs/common';
import UsersController from './users/api/users.controller';
import { UsersService } from './users/application/users/users.service';
import { User, UserSchema } from './users/domain/user.entity';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersQueryRepository } from './users/infrastructure/query/users.query-repository';
import { UsersRepository } from './users/infrastructure/users.repisitory';
import { BcryptService } from './auth/application/bcrypt.service';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth/api/auth.controller';
import { AuthService } from './auth/application/auth.service';
import { LocalStrategy } from './auth/guards/local/local.strategy';
import { AuthQueryRepository } from './auth/infrastructure/query/auth.query-repository';
import { JwtStrategy } from './auth/guards/bearer/jwt.strategy';
import { EmailService } from '../notify/email.service';
import { UserAccountUseCases } from './users/application/usecases';
import {
  DeviceEntity,
  DeviceSchema,
} from './security-devices/domain/device.entity';
import { DevicesUseCases } from './security-devices/application/usecases';
import { DevicesRepository } from './security-devices/infrastructure/devices.repository';
import { DevicesQueryRepository } from './security-devices/infrastructure/query/devices.query-repository';
import { DeviceQueryHandlers } from './security-devices/infrastructure/query';
import { DevicesController } from './security-devices/api/devices.controller';
import { RefreshTokenStrategy } from './auth/guards/refresh/refresh-token.strategy';
import { ACCESS_TOKEN_EXPIRES_IN, ACCESS_TOKEN_SECRET } from './constants';

@Module({
  imports: [
    JwtModule.register({
      secret: ACCESS_TOKEN_SECRET,
      signOptions: { expiresIn: ACCESS_TOKEN_EXPIRES_IN }, // Время жизни токена
    }),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: DeviceEntity.name, schema: DeviceSchema },
    ]),
  ],
  controllers: [UsersController, AuthController, DevicesController],
  providers: [
    UsersService,
    UsersQueryRepository,
    UsersRepository,
    BcryptService,
    AuthService,
    LocalStrategy,
    AuthQueryRepository,
    JwtStrategy,
    RefreshTokenStrategy,
    EmailService,
    DevicesRepository,
    DevicesQueryRepository,
    ...UserAccountUseCases,
    ...DevicesUseCases,
    ...DeviceQueryHandlers,
  ],
})
export class UserAccountsModule {}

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

@Module({
  imports: [
    JwtModule.register({
      secret: 'access-token-secret',
      signOptions: { expiresIn: '60m' }, // Время жизни токена
    }),
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UsersController, AuthController],
  providers: [
    UsersService,
    UsersQueryRepository,
    UsersRepository,
    BcryptService,
    AuthService,
    LocalStrategy,
    AuthQueryRepository,
    JwtStrategy,
    EmailService,
  ],
})
export class UserAccountsModule {}

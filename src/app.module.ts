import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BloggersPlatformModule } from './modules/bloggers-platform/bloggers-platform.module';
import { getModelToken, MongooseModule } from '@nestjs/mongoose';
import { TestingModule } from './modules/testing/testing.module';
import { UserAccountsModule } from './modules/user-accounts/user-accounts.module';
import { NotifyModule } from './modules/notify/notify.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { ThrottlerModule } from '@nestjs/throttler';
import {
  AUTH_THROTTLE_LIMIT,
  AUTH_THROTTLE_TTL,
} from './modules/user-accounts/constants';
import {
  ApiRequest,
  ApiRequestModelType,
  ApiRequestSchema,
} from './core/throttler/api-request.entity';
import { MongoThrottlerStorage } from './core/throttler/mongo-throttler.storage';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
    }),
    CqrsModule.forRoot(),
    //ThrottlerGuard навешан точечно на AuthController, глобальным гвардом не регистрируем
    ThrottlerModule.forRootAsync({
      imports: [
        MongooseModule.forFeature([
          { name: ApiRequest.name, schema: ApiRequestSchema },
        ]),
      ],
      inject: [getModelToken(ApiRequest.name)],
      useFactory: (apiRequestModel: ApiRequestModelType) => ({
        throttlers: [
          {
            name: 'default',
            ttl: AUTH_THROTTLE_TTL,
            limit: AUTH_THROTTLE_LIMIT,
          },
        ],
        storage: new MongoThrottlerStorage(apiRequestModel),
      }),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
    }),
    BloggersPlatformModule,
    TestingModule,
    UserAccountsModule,
    NotifyModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

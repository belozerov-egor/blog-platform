import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { pipesSetup } from './setup/pipes.setup';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  //приложение живёт за прокси (туннель/хостинг), поэтому реальный ip клиента
  //лежит в X-Forwarded-For. Без этого req.ip === адрес прокси, и тогда
  //лимитер держит один общий счётчик на всех, а в списке девайсов пишется ip прокси
  app.set('trust proxy', true);
  app.setGlobalPrefix('api');
  app.use(cookieParser());
  pipesSetup(app);
  const port = process.env.PORT ?? 5003;
  await app.listen(port);
  console.log(`Server started on port ${port}`);
}
bootstrap();

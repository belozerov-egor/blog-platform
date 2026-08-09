import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { pipesSetup } from './setup/pipes.setup';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  pipesSetup(app);
  await app.listen(process.env.PORT ?? 5003);
}
bootstrap();

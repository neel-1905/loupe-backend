import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.setGlobalPrefix('api/v1', {
    exclude: ['api/auth/*path'],
  });

  app.enableCors({});

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap()
  .then(() => {})
  .catch((err) => console.log('BOOTSTRAP ERROR:', err));

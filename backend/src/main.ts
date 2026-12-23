
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import helmet from 'helmet';
import { config } from 'dotenv';
import { resolve } from 'path';
import { AppModule } from './app.module';

// Muat .env secara eksplisit dari folder backend
config({
  path: resolve(__dirname, '..', '.env'),
});

console.log(
  'Groq API key loaded:',
  Boolean(process.env.GROQ_API_KEY),
);

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = Number(process.env.PORT || 3000);

  await app.listen(port);
}

bootstrap();

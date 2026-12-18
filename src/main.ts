import 'reflect-metadata';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  await app.listen(Number(process.env['APP_PORT'] ?? 3000));
}

void bootstrap();

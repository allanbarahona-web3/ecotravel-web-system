import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  if (process.env.NODE_ENV === 'production') throw new Error('This local prototype is not ready for deployment');
  if (process.env.PORTAL_ORIGIN !== 'http://localhost:3000') throw new Error('Set PORTAL_ORIGIN to http://localhost:3000 for local use');
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(process.env.PORT ?? 3001, '127.0.0.1');
}

void bootstrap();

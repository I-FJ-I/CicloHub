import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { PasarelaModule } from './pasarela.module';
import { ValidationPipe } from '@nestjs/common';

if (existsSync('.env')) process.loadEnvFile('.env');

async function bootstrap() {
  const app = await NestFactory.create(PasarelaModule);
  // Descartamos propiedades que no estén en el DTO
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();

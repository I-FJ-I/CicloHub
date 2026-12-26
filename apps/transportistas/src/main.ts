import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { configurarVistas } from './infrastructure/config/vistas';
import { TransportistasModule } from './transportistas.module';

if (existsSync('.env')) process.loadEnvFile('.env');

async function bootstrap() {
  const app =
    await NestFactory.create<NestExpressApplication>(TransportistasModule);
  configurarVistas(app, __dirname);
  await app.listen(process.env.PORT ?? 3003);
}
void bootstrap();

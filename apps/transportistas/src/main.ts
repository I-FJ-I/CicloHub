import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { configurarVistas } from './infrastructure/config/vistas';
import { TransportistasModule } from './transportistas.module';
import {
  CONFIGURACION,
  type Configuracion,
} from './infrastructure/config/configuracion';
import { configurarSesion } from './infrastructure/config/sesion';

if (existsSync('.env')) process.loadEnvFile('.env');

async function bootstrap() {
  const app =
    await NestFactory.create<NestExpressApplication>(TransportistasModule);
  configurarVistas(app, __dirname);
  configurarSesion(app, app.get<Configuracion>(CONFIGURACION));
  await app.listen(process.env.PORT ?? 3003);
}
void bootstrap();

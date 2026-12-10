import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { PasarelaModule } from './pasarela.module';

if (existsSync('.env')) process.loadEnvFile('.env');

async function bootstrap() {
  const app = await NestFactory.create(PasarelaModule);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();

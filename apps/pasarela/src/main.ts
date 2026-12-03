import { NestFactory } from '@nestjs/core';
import { PasarelaModule } from './pasarela.module';

async function bootstrap() {
  const app = await NestFactory.create(PasarelaModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();

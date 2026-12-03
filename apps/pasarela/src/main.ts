import { NestFactory } from '@nestjs/core';
import { PasarelaModule } from './pasarela.module';

async function bootstrap() {
  const app = await NestFactory.create(PasarelaModule);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

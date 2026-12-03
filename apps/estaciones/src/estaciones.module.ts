import { Module } from '@nestjs/common';
import { EstacionesController } from './estaciones.controller';
import { HealthController } from './health.controller';

@Module({
  controllers: [HealthController, EstacionesController],
})
export class EstacionesModule {}

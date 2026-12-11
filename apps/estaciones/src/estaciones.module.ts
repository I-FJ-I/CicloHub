import { Module } from '@nestjs/common';
import {
  EstacionesService,
  IServicioEstaciones,
} from './application/servicio-estaciones';
import { EstacionRepository } from './domain/ports/estacion.repository';
import { EstacionesController } from './estaciones.controller';
import { HealthController } from './health.controller';
import { EstacionMemoryRepository } from './infrastructure/persistence/estacion.memory.repository';

@Module({
  controllers: [HealthController, EstacionesController],
  providers: [
    { provide: EstacionRepository, useClass: EstacionMemoryRepository },
    { provide: IServicioEstaciones, useClass: EstacionesService },
  ],
})
export class EstacionesModule {}

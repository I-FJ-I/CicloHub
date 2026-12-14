import { Module } from '@nestjs/common';
import { EstacionesService } from './application/services/servicio-estaciones';
import { IServicioEstaciones } from './domain/ports/servicio-estaciones.port';
import { EstacionRepository } from './domain/repositories/estacion.repository';
import { EstacionMemoryRepository } from './infrastructure/persistence/estacion.memory.repository';
import { EstacionesController } from './presentation/controllers/estaciones.controller';
import { HealthController } from './presentation/controllers/health.controller';

@Module({
  controllers: [HealthController, EstacionesController],
  providers: [
    { provide: EstacionRepository, useClass: EstacionMemoryRepository },
    { provide: IServicioEstaciones, useClass: EstacionesService },
  ],
})
export class EstacionesModule {}

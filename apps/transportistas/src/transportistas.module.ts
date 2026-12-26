import { Module } from '@nestjs/common';
import {
  CONFIGURACION,
  leerConfiguracion,
} from './infrastructure/config/configuracion';
import { HealthController } from './presentation/controllers/health.controller';
import { InicioController } from './presentation/controllers/inicio.controller';

@Module({
  controllers: [HealthController, InicioController],
  providers: [
    {
      provide: CONFIGURACION,
      useFactory: () => leerConfiguracion(process.env),
    },
  ],
})
export class TransportistasModule {}

import { Module } from '@nestjs/common';
import {
  CONFIGURACION,
  leerConfiguracion,
} from './infrastructure/config/configuracion';
import { HealthController } from './presentation/controllers/health.controller';
import { InicioController } from './presentation/controllers/inicio.controller';
import { HttpModule } from '@nestjs/axios';
import { AuthController } from './presentation/controllers/auth.controller';
import { TransportistasRepository } from './domain/repositories/transportistas.repository';
import { TransportistasJsonServerRepository } from './infrastructure/persistence/transportistas.json-server.repository';
import { AuthService } from './application/services/servicio-auth';
import { PanelController } from './presentation/controllers/panel.controller';

// Constante que limita el tiempo de espera a estaciones y a json-server.
const TIEMPO_MAXIMO_MS = 5000;

@Module({
  imports: [HttpModule.register({ timeout: TIEMPO_MAXIMO_MS })],
  controllers: [
    HealthController,
    InicioController,
    AuthController,
    PanelController,
  ],
  providers: [
    {
      provide: CONFIGURACION,
      useFactory: () => leerConfiguracion(process.env),
    },
    {
      provide: TransportistasRepository,
      useClass: TransportistasJsonServerRepository,
    },
    AuthService,
  ],
})
export class TransportistasModule {}

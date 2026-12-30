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
import { EstacionesController } from './presentation/controllers/estaciones.controller';
import { EstacionesService } from './application/services/servicio-estaciones';
import { EstacionesPort } from './domain/ports/estaciones.port';
import { EstacionesHttpAdapter } from './infrastructure/adapters/estaciones.http.adapter';
import { InscripcionesRepository } from './domain/repositories/inscripciones.repository';
import { InscripcionesJsonServerRepository } from './infrastructure/persistence/inscripciones.json-server.repository';

// Constante que limita el tiempo de espera a estaciones y a json-server.
const TIEMPO_MAXIMO_MS = 5000;

@Module({
  imports: [HttpModule.register({ timeout: TIEMPO_MAXIMO_MS })],
  controllers: [
    HealthController,
    InicioController,
    AuthController,
    PanelController,
    EstacionesController,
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
    { provide: EstacionesPort, useClass: EstacionesHttpAdapter },
    {
      provide: InscripcionesRepository,
      useClass: InscripcionesJsonServerRepository,
    },
    AuthService,
    EstacionesService,
  ],
})
export class TransportistasModule {}

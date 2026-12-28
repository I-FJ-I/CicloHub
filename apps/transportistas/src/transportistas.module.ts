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

@Module({
  imports: [HttpModule],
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

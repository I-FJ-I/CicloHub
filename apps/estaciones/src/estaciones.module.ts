import { Module } from '@nestjs/common';
import { EstacionesService } from './application/services/servicio-estaciones';
import { IServicioEstaciones } from './domain/ports/servicio-estaciones.port';
import { EstacionRepository } from './domain/repositories/estacion.repository';
import { EstacionMemoryRepository } from './infrastructure/persistence/estacion.memory.repository';
import { EstacionesController } from './presentation/controllers/estaciones.controller';
import { HealthController } from './presentation/controllers/health.controller';
import { EVENTOS_CLIENT } from './infrastructure/config/tokens';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { BusEventosPort } from './domain/ports/bus-eventos.port';
import { KafkaEventBus } from './infrastructure/adapters/bus-eventos.kafka.adapter';

@Module({
  controllers: [HealthController, EstacionesController],
  imports: [
    ClientsModule.registerAsync([
      {
        name: EVENTOS_CLIENT,
        useFactory: () => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: 'estaciones-eventos',
              brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(
                ',',
              ),
            },
            producerOnlyMode: true, // solo publica: no se une a ningún grupo
          },
        }),
      },
    ]),
  ],
  providers: [
    { provide: EstacionRepository, useClass: EstacionMemoryRepository },
    { provide: BusEventosPort, useClass: KafkaEventBus },
    { provide: IServicioEstaciones, useClass: EstacionesService },
  ],
})
export class EstacionesModule {}

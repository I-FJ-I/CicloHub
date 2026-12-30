import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { EstacionesController } from '../src/presentation/controllers/estaciones.controller';
import { EstacionesPort } from '../src/domain/ports/estaciones.port';
import { EstacionesKafkaAdapter } from '../src/infrastructure/adapters/estaciones.kafka.adapter';
import { HealthController } from '../src/presentation/controllers/health.controller';
import { ESTACIONES_CLIENT } from '../src/infrastructure/config/tokens';
import { BicicletasController } from '../src/presentation/controllers/bicicletas.controller';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: ESTACIONES_CLIENT,
        useFactory: () => ({
          transport: Transport.KAFKA,
          options: {
            client: {
              clientId: 'pasarela',
              brokers: (process.env.KAFKA_BROKERS ?? 'localhost:9092').split(
                ',',
              ),
            },
            // Grupo propio para leer las respuestas (topics *.reply).
            consumer: { groupId: 'pasarela' },
          },
        }),
      },
    ]),
  ],
  controllers: [HealthController, EstacionesController, BicicletasController],
  providers: [{ provide: EstacionesPort, useClass: EstacionesKafkaAdapter }],
})
export class PasarelaModule {}

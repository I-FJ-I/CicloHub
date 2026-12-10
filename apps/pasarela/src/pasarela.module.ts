import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ESTACIONES_QUEUE } from '@app/messaging-contracts';
import { EstacionesController } from '../src/presentation/controllers/estaciones.controller';
import { EstacionesPort } from '../src/domain/ports/estaciones.port';
import { EstacionesRmqAdapter } from '../src/infrastructure/adapters/estaciones.rmq.adapter';
import { HealthController } from '../src/presentation/controllers/health.controller';
import { ESTACIONES_CLIENT } from '../src/infrastructure/config/tokens';

@Module({
  imports: [
    ClientsModule.registerAsync([
      {
        name: ESTACIONES_CLIENT,
        useFactory: () => ({
          transport: Transport.RMQ,
          options: {
            urls: [process.env.RABBITMQ_URL ?? 'amqp://localhost:5672'],
            queue: ESTACIONES_QUEUE,
            queueOptions: { durable: true },
          },
        }),
      },
    ]),
  ],
  controllers: [HealthController, EstacionesController],
  providers: [{ provide: EstacionesPort, useClass: EstacionesRmqAdapter }],
})
export class PasarelaModule {}

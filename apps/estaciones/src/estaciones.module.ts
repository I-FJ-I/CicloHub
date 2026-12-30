import { Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { type ClienteRedis, REDIS, redisProvider } from '@app/redis';
import { EstacionesService } from './application/services/servicio-estaciones';
import { PublicadorEventos } from './application/services/publicador-eventos';
import { IServicioEstaciones } from './domain/ports/servicio-estaciones.port';
import { EstacionRepository } from './domain/repositories/estacion.repository';
import { EstacionesController } from './presentation/controllers/estaciones.controller';
import { HealthController } from './presentation/controllers/health.controller';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { BusEventosPort } from './domain/ports/bus-eventos.port';
import { KafkaEventBus } from './infrastructure/adapters/bus-eventos.kafka.adapter';
import { ServicioDisponibilidad } from './application/services/servicio-disponibilidad';
import { DisponibilidadLectura } from './domain/ports/disponibilidad-lectura.port';
import { DisponibilidadRedisLectura } from './infrastructure/persistence/disponibilidad.redis.lectura';
import { DisponibilidadController } from './presentation/controllers/disponibilidad.controller';
import { DataSource } from 'typeorm';
import { EsquemaGestor } from './infrastructure/persistence/esquema-gestor';
import { EstacionPgRepository } from './infrastructure/persistence/estacion.pg.repository';
import { dataSourceProvider } from './infrastructure/persistence/data-source.provider';
import { DATA_SOURCE, EVENTOS_CLIENT } from './infrastructure/config/tokens';
import { BicicletasService } from './application/services/servicio-bicicletas';
import { BicicletaRepository } from './domain/repositories/bicicleta.repository';
import { IServicioBicicletas } from './domain/ports/servicio-bicicletas.port';
import { BicicletasController } from './presentation/controllers/bicicletas.controller';
import { BicicletaPgRepository } from './infrastructure/persistence/bicicleta.pg.repository';

@Module({
  controllers: [
    HealthController,
    EstacionesController,
    DisponibilidadController,
    BicicletasController,
  ],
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
    EsquemaGestor,
    PublicadorEventos,
    { provide: EstacionRepository, useClass: EstacionPgRepository },
    { provide: BicicletaRepository, useClass: BicicletaPgRepository },
    { provide: BusEventosPort, useClass: KafkaEventBus },
    { provide: IServicioEstaciones, useClass: EstacionesService },
    { provide: IServicioBicicletas, useClass: BicicletasService },
    redisProvider,
    dataSourceProvider,
    { provide: DisponibilidadLectura, useClass: DisponibilidadRedisLectura },
    ServicioDisponibilidad,
  ],
})
export class EstacionesModule implements OnApplicationShutdown {
  constructor(
    @Inject(REDIS) private readonly redis: ClienteRedis,
    @Inject(DATA_SOURCE) private readonly dataSource: DataSource,
  ) {}

  // Cierra Redis y PostgreSQL al parar (main.ts llama a enableShutdownHooks)
  async onApplicationShutdown(): Promise<void> {
    await Promise.all([this.redis.close(), this.dataSource.destroy()]);
  }
}

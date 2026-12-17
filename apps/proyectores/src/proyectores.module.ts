import { Inject, Module, OnApplicationShutdown } from '@nestjs/common';
import { ProyectorDisponibilidad } from './application/services/proyector-disponibilidad';
import { DisponibilidadRepository } from './domain/ports/disponibilidad.repository';
import {
  type ClienteRedis,
  REDIS,
  redisProvider,
} from './infrastructure/config/redis.provider';
import { DisponibilidadRedisRepository } from './infrastructure/persistence/disponibilidad.redis.repository';
import { EventosEstacionesController } from './presentation/controllers/eventos-estaciones.controller';
import { HealthController } from './presentation/controllers/health.controller';

@Module({
  controllers: [HealthController, EventosEstacionesController],
  providers: [
    redisProvider,
    {
      provide: DisponibilidadRepository,
      useClass: DisponibilidadRedisRepository,
    },
    ProyectorDisponibilidad,
  ],
})
export class ProyectoresModule implements OnApplicationShutdown {
  constructor(@Inject(REDIS) private readonly redis: ClienteRedis) {}

  // Cierra la conexión con Redis al parar (main.ts llama a enableShutdownHooks).
  // En node-redis v6, close() sustituye a quit(), que está obsoleto.
  async onApplicationShutdown(): Promise<void> {
    await this.redis.close();
  }
}

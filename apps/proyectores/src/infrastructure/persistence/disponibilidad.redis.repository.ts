import { Inject, Injectable } from '@nestjs/common';
import {
  DisponibilidadInicial,
  DisponibilidadRepository,
} from '../../domain/ports/disponibilidad.repository';
import { type ClienteRedis, REDIS } from '../config/redis.provider';

// Clave de la arquitectura de datos (prefijo t:{gestor} = aislamiento por gestor)
export const claveDisponibilidad = (gestorId: string, estacionId: string) =>
  `t:${gestorId}:est:${estacionId}:disp`;

@Injectable()
export class DisponibilidadRedisRepository extends DisponibilidadRepository {
  constructor(@Inject(REDIS) private readonly redis: ClienteRedis) {
    super();
  }

  // HSETNX solo escribe si el campo no existe: si el evento llega dos veces
  // (Kafka entrega «al menos una vez»), no pisa valores que ya hayan cambiado.
  async inicializar({
    gestorId,
    estacionId,
    capacidad,
  }: DisponibilidadInicial): Promise<void> {
    const clave = claveDisponibilidad(gestorId, estacionId);
    await this.redis
      .multi()
      .hSetNX(clave, 'bicis', '0')
      .hSetNX(clave, 'libres', String(capacidad))
      .hSetNX(clave, 'estado', 'ABIERTA')
      .exec();
  }
}

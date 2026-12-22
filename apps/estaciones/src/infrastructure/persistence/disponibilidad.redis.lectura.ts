import { Inject, Injectable } from '@nestjs/common';
import { claveDisponibilidad, type ClienteRedis, REDIS } from '@app/redis';
import type { Estacion } from '../../domain/aggregates/estacion';
import {
  Disponibilidad,
  DisponibilidadLectura,
} from '../../domain/ports/disponibilidad-lectura.port';

@Injectable()
export class DisponibilidadRedisLectura extends DisponibilidadLectura {
  constructor(@Inject(REDIS) private readonly redis: ClienteRedis) {
    super();
  }

  async obtener(estacion: Estacion): Promise<Disponibilidad | null> {
    // HGETALL devuelve {} si la clave no existe: el proyector aún no la ha creado
    const hash = await this.redis.hGetAll(
      claveDisponibilidad(estacion.gestorId.valor, estacion.id.id),
    );
    if (hash.estado === undefined) {
      return null;
    }
    return {
      bicis: Number(hash.bicis),
      libres: Number(hash.libres),
      estado: hash.estado,
    };
  }
}

import type { ClienteRedis } from '../config/redis.provider';
import {
  claveDisponibilidad,
  DisponibilidadRedisRepository,
} from './disponibilidad.redis.repository';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESTACION = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';

// Prueba unitaria: el cliente es un doble. La de integración (*.int-spec.ts)
// usa un Redis real.
describe('DisponibilidadRedisRepository', () => {
  it('la clave sigue el formato t:{gestor}:est:{estacion}:disp', () => {
    expect(claveDisponibilidad(MURCIA, ESTACION)).toBe(
      `t:${MURCIA}:est:${ESTACION}:disp`,
    );
  });

  it('inicializar escribe los tres campos con HSETNX en una transacción', async () => {
    const transaccion = {
      hSetNX: jest.fn().mockReturnThis(),
      exec: jest.fn().mockResolvedValue([]),
    };
    const redis = {
      multi: jest.fn().mockReturnValue(transaccion),
    } as unknown as ClienteRedis;
    const repo = new DisponibilidadRedisRepository(redis);

    await repo.inicializar({
      gestorId: MURCIA,
      estacionId: ESTACION,
      capacidad: 20,
    });

    const clave = claveDisponibilidad(MURCIA, ESTACION);
    expect(transaccion.hSetNX.mock.calls).toEqual([
      [clave, 'bicis', '0'],
      [clave, 'libres', '20'],
      [clave, 'estado', 'ABIERTA'],
    ]);
    expect(transaccion.exec).toHaveBeenCalled();
  });
});

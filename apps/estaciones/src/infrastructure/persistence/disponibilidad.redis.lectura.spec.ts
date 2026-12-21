import { claveDisponibilidad, type ClienteRedis } from '@app/redis';
import { Estacion } from '../../domain/aggregates/estacion';
import { DisponibilidadRedisLectura } from './disponibilidad.redis.lectura';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

const estacion = (): Estacion => {
  const r = Estacion.crear({
    gestorId: MURCIA,
    nombre: 'Plaza Circular',
    capacidad: 20,
    lat: 37.99,
    lon: -1.13,
  });
  if (!r.ok) throw new Error('estación de prueba inválida');
  return r.value;
};

// Unitario: el cliente de Redis es un mock; la prueba con Redis real
// está en disponibilidad.redis.lectura.int-spec.ts
describe('DisponibilidadRedisLectura', () => {
  const crear = (hash: Record<string, string>) => {
    const hGetAll = jest.fn().mockResolvedValue(hash);
    const redis = { hGetAll } as unknown as ClienteRedis;
    return { lectura: new DisponibilidadRedisLectura(redis), hGetAll };
  };

  it('lee la clave compartida con el proyector y convierte a número', async () => {
    const { lectura, hGetAll } = crear({
      bicis: '0',
      libres: '20',
      estado: 'ABIERTA',
    });
    const e = estacion();

    const r = await lectura.obtener(e);

    expect(r).toEqual({ bicis: 0, libres: 20, estado: 'ABIERTA' });
    expect(hGetAll).toHaveBeenCalledWith(claveDisponibilidad(MURCIA, e.id.id));
  });

  it('clave inexistente (HGETALL devuelve {}): null', async () => {
    const { lectura } = crear({});

    expect(await lectura.obtener(estacion())).toBeNull();
  });
});

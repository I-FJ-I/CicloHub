import {
  claveDisponibilidad,
  type ClienteRedis,
  crearClienteRedis,
} from '@app/redis';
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

// Integración contra un Redis real
describe('DisponibilidadRedisLectura (integración)', () => {
  let redis: ClienteRedis;
  let lectura: DisponibilidadRedisLectura;

  beforeAll(async () => {
    redis = await crearClienteRedis('redis://localhost:6379/15');
    lectura = new DisponibilidadRedisLectura(redis);
  });

  beforeEach(async () => {
    await redis.flushDb();
  });

  afterAll(async () => {
    await redis.close();
  });

  it('lee el hash que escribe el proyector', async () => {
    const e = estacion();
    await redis.hSet(claveDisponibilidad(MURCIA, e.id.id), {
      bicis: '0',
      libres: '20',
      estado: 'ABIERTA',
    });

    expect(await lectura.obtener(e)).toEqual({
      bicis: 0,
      libres: 20,
      estado: 'ABIERTA',
    });
  });

  it('sin hash todavía: null', async () => {
    expect(await lectura.obtener(estacion())).toBeNull();
  });
});

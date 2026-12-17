import { type ClienteRedis, crearClienteRedis } from '../config/redis.provider';
import {
  claveDisponibilidad,
  DisponibilidadRedisRepository,
} from './disponibilidad.redis.repository';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const CARTAGENA = '7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d';
const ESTACION = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';

// Integración contra un Redis real. BD de pruebas por variable de entorno
// (CCPS tema 8): la base 15, para no tocar la 0 de desarrollo.
describe('DisponibilidadRedisRepository (integración)', () => {
  let redis: ClienteRedis;
  let repo: DisponibilidadRedisRepository;
  const clave = claveDisponibilidad(MURCIA, ESTACION);
  const datos = { gestorId: MURCIA, estacionId: ESTACION, capacidad: 20 };

  beforeAll(async () => {
    redis = await crearClienteRedis(
      process.env.REDIS_URL ?? 'redis://localhost:6379/15',
    );
    repo = new DisponibilidadRedisRepository(redis);
  });

  beforeEach(async () => {
    await redis.flushDb();
  });

  afterAll(async () => {
    await redis.close();
  });

  it('crea el hash con bicis, libres y estado', async () => {
    await repo.inicializar(datos);

    expect(await redis.hGetAll(clave)).toEqual({
      bicis: '0',
      libres: '20',
      estado: 'ABIERTA',
    });
  });

  it('un evento repetido no pisa valores ya cambiados', async () => {
    await repo.inicializar(datos);
    await redis.hSet(clave, 'bicis', '3');

    await repo.inicializar(datos);

    expect(await redis.hGet(clave, 'bicis')).toBe('3');
  });

  it('dos gestores no comparten clave', async () => {
    await repo.inicializar(datos);

    expect(await redis.exists(claveDisponibilidad(CARTAGENA, ESTACION))).toBe(
      0,
    );
  });
});

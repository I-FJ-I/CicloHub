import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { PasarelaModule } from '../src/pasarela.module';
import { EstacionesPort } from '../src/domain/ports/estaciones.port';
import {
  CODIGO_DISPONIBILIDAD_NO_CALCULADA,
  CODIGO_ESTACION_NO_ENCONTRADA,
  CODIGO_LIMITE_PLAN,
} from '@app/messaging-contracts';
import { ESTACIONES_CLIENT } from '../src/infrastructure/config/tokens';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

describe('Pasarela (e2e)', () => {
  let app: INestApplication<App>;
  const puerto = {
    salud: jest.fn(),
    alta: jest.fn(),
    listar: jest.fn(),
    obtener: jest.fn(),
    disponibilidad: jest.fn(),
  };

  beforeEach(() => jest.resetAllMocks());

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [PasarelaModule],
    })
      .overrideProvider(ESTACIONES_CLIENT)
      .useValue({})
      .overrideProvider(EstacionesPort)
      .useValue(puerto)
      .compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health → 200 UP', () =>
    request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect({ status: 'UP' }));

  const cuerpo = {
    gestorId: GESTOR,
    plan: 'BASICO',
    nombre: 'Plaza Circular',
    capacidad: 20,
    lat: 37.99,
    lon: -1.13,
  };

  it('alta válida → 201 con la estación', async () => {
    const estacion = { id: 'id-1', ...cuerpo };
    puerto.alta.mockResolvedValue({ ok: true, estacion });
    await request(app.getHttpServer())
      .post('/estaciones')
      .send(cuerpo)
      .expect(201)
      .expect(estacion);
  });

  it('cuerpo mal formado → 400 sin llamar a estaciones', async () => {
    await request(app.getHttpServer())
      .post('/estaciones')
      .send({ ...cuerpo, nombre: '', capacidad: 'veinte', plan: 'ORO' })
      .expect(400);
    expect(puerto.alta).not.toHaveBeenCalled();
  });

  it('error de dominio → 400', async () => {
    puerto.alta.mockResolvedValue({
      ok: false,
      error: { codigo: 'CAPACIDAD_INVALIDA', mensaje: 'capacidad' },
    });
    await request(app.getHttpServer())
      .post('/estaciones')
      .send({ ...cuerpo, capacidad: 0 })
      .expect(400);
  });

  it('gestorId que no es un UUID → 400 con el mensaje de estaciones', async () => {
    const mensaje = 'El identificador del gestor debe ser un UUID v4: murcia';
    puerto.alta.mockResolvedValue({
      ok: false,
      error: { codigo: 'GESTOR_ID_INVALIDO', mensaje },
    });
    const respuesta = await request(app.getHttpServer())
      .post('/estaciones')
      .send({ ...cuerpo, gestorId: 'murcia' })
      .expect(400);
    expect((respuesta.body as { message: string }).message).toBe(mensaje);
  });

  it('límite del plan → 409', async () => {
    puerto.alta.mockResolvedValue({
      ok: false,
      error: { codigo: CODIGO_LIMITE_PLAN, mensaje: 'límite' },
    });
    await request(app.getHttpServer())
      .post('/estaciones')
      .send(cuerpo)
      .expect(409);
  });

  it('estaciones no responde → 503', async () => {
    puerto.alta.mockRejectedValue(new Error('timeout'));
    await request(app.getHttpServer())
      .post('/estaciones')
      .send(cuerpo)
      .expect(503);
  });

  describe('consultas', () => {
    const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
    const estacion = { id: ESTACION, ...cuerpo };
    const rutaRedis = `/estaciones/${ESTACION}/disponibilidad?gestorId=${GESTOR}`;

    it('GET /estaciones/health sigue siendo la salud (no un id)', async () => {
      puerto.salud.mockResolvedValue({ status: 'UP', servicio: 'estaciones' });
      await request(app.getHttpServer())
        .get('/estaciones/health')
        .expect(200)
        .expect({ status: 'UP', servicio: 'estaciones' });
      expect(puerto.obtener).not.toHaveBeenCalled();
    });

    it('GET /estaciones?gestorId → 200 con el listado', async () => {
      puerto.listar.mockResolvedValue({ ok: true, estaciones: [estacion] });
      await request(app.getHttpServer())
        .get(`/estaciones?gestorId=${GESTOR}`)
        .expect(200)
        .expect([estacion]);
      expect(puerto.listar).toHaveBeenCalledWith({ gestorId: GESTOR });
    });

    it('GET /estaciones?gestorId → 200 con [] si no tiene estaciones', async () => {
      puerto.listar.mockResolvedValue({ ok: true, estaciones: [] });
      await request(app.getHttpServer())
        .get(`/estaciones?gestorId=${GESTOR}`)
        .expect(200)
        .expect([]);
    });

    it.each([
      ['sin gestorId', '/estaciones'],
      ['gestorId que no es UUID', '/estaciones?gestorId=murcia'],
      ['id que no es UUID', `/estaciones/abc?gestorId=${GESTOR}`],
      ['detalle sin gestorId', `/estaciones/${ESTACION}`],
    ])('%s → 400 sin llamar a estaciones', async (_caso, ruta) => {
      await request(app.getHttpServer()).get(ruta).expect(400);
      expect(puerto.listar).not.toHaveBeenCalled();
      expect(puerto.obtener).not.toHaveBeenCalled();
    });

    it('GET /estaciones/:id → 200 con la estación', async () => {
      puerto.obtener.mockResolvedValue({ ok: true, estacion });
      await request(app.getHttpServer())
        .get(`/estaciones/${ESTACION}?gestorId=${GESTOR}`)
        .expect(200)
        .expect(estacion);
      expect(puerto.obtener).toHaveBeenCalledWith({
        gestorId: GESTOR,
        id: ESTACION,
      });
    });

    it('GET /estaciones/:id no encontrada o de otro gestor → 404', async () => {
      puerto.obtener.mockResolvedValue({
        ok: false,
        error: { codigo: CODIGO_ESTACION_NO_ENCONTRADA, mensaje: 'no existe' },
      });
      await request(app.getHttpServer())
        .get(`/estaciones/${ESTACION}?gestorId=${GESTOR}`)
        .expect(404);
    });

    it('estaciones no responde → 503 en listado y detalle', async () => {
      puerto.listar.mockRejectedValue(new Error('timeout'));
      puerto.obtener.mockRejectedValue(new Error('timeout'));
      await request(app.getHttpServer())
        .get(`/estaciones?gestorId=${GESTOR}`)
        .expect(503);
      await request(app.getHttpServer())
        .get(`/estaciones/${ESTACION}?gestorId=${GESTOR}`)
        .expect(503);
    });

    it('GET /estaciones/:id/disponibilidad → 200 con bicis, libres y estado', async () => {
      const disponibilidad = { bicis: 0, libres: 20, estado: 'ABIERTA' };
      puerto.disponibilidad.mockResolvedValue({ ok: true, disponibilidad });
      await request(app.getHttpServer())
        .get(rutaRedis)
        .expect(200)
        .expect(disponibilidad);
      expect(puerto.disponibilidad).toHaveBeenCalledWith({
        gestorId: GESTOR,
        id: ESTACION,
      });
    });

    it('aún no calculada → 404', async () => {
      puerto.disponibilidad.mockResolvedValue({
        ok: false,
        error: {
          codigo: CODIGO_DISPONIBILIDAD_NO_CALCULADA,
          mensaje: 'aún no calculada',
        },
      });
      await request(app.getHttpServer()).get(rutaRedis).expect(404);
    });

    it('id que no es un UUID → 400 sin llamar a estaciones', async () => {
      await request(app.getHttpServer())
        .get(`/estaciones/no-uuid/disponibilidad?gestorId=${GESTOR}`)
        .expect(400);
      expect(puerto.disponibilidad).not.toHaveBeenCalled();
    });
  });
});

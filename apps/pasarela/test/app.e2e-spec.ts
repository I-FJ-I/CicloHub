import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { PasarelaModule } from '../src/pasarela.module';
import { EstacionesPort } from '../src/domain/ports/estaciones.port';
import { CODIGO_LIMITE_PLAN } from '@app/messaging-contracts';
import { ESTACIONES_CLIENT } from '../src/infrastructure/config/tokens';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

describe('Pasarela (e2e)', () => {
  let app: INestApplication<App>;
  const puerto = { salud: jest.fn(), alta: jest.fn() };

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
});

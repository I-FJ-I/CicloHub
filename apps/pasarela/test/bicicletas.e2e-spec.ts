import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { EstacionesPort } from '../src/domain/ports/estaciones.port';
import { ESTACIONES_CLIENT } from '../src/infrastructure/config/tokens';
import { PasarelaModule } from '../src/pasarela.module';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
const BICICLETA = '5c7d9e1f-2a3b-4c4d-8e5f-6a7b8c9d0e1f';

describe('Bicicletas en la pasarela (e2e)', () => {
  let app: INestApplication<App>;
  const puerto = {
    altaBicicleta: jest.fn(),
    listarBicicletas: jest.fn(),
    obtenerBicicleta: jest.fn(),
  };
  const cuerpo = {
    gestorId: GESTOR,
    plan: 'BASICO',
    codigo: 'MU-001',
    modelo: 'Urbana 3',
    estacionId: ESTACION,
  };
  const bicicleta = {
    id: BICICLETA,
    gestorId: GESTOR,
    codigo: 'MU-001',
    modelo: 'Urbana 3',
    estado: 'DISPONIBLE',
    estacionId: ESTACION,
    alta: '2026-12-26T10:00:00.000Z',
  };
  const fallo = (codigo: string) => ({
    ok: false,
    error: { codigo, mensaje: `motivo de ${codigo}` },
  });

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

  describe('POST /bicicletas', () => {
    const alta = (cambios: object = {}) =>
      request(app.getHttpServer())
        .post('/bicicletas')
        .send({ ...cuerpo, ...cambios });

    it('alta válida devuelve 201 con la bicicleta', async () => {
      puerto.altaBicicleta.mockResolvedValue({ ok: true, bicicleta });

      await alta().expect(201).expect(bicicleta);
      expect(puerto.altaBicicleta).toHaveBeenCalledWith(cuerpo);
    });

    it.each([
      ['gestorId', 'murcia'],
      ['estacionId', 'abc'],
      ['plan', 'ORO'],
      ['codigo', ''],
      ['modelo', ''],
    ])(
      '%s no válido (%j) devuelve 400 sin llamar a estaciones',
      async (campo, v) => {
        await alta({ [campo]: v }).expect(400);
        expect(puerto.altaBicicleta).not.toHaveBeenCalled();
      },
    );

    it.each([
      ['CODIGO_BICICLETA_CARACTERES_INVALIDOS', 400],
      ['ESTACION_NO_ENCONTRADA', 404],
      ['CODIGO_BICICLETA_REPETIDO', 409],
    ])('%s devuelve %i con su mensaje', async (codigo, estado) => {
      puerto.altaBicicleta.mockResolvedValue(fallo(codigo));

      const respuesta = await alta().expect(estado);

      expect((respuesta.body as { message: string }).message).toBe(
        `motivo de ${codigo}`,
      );
    });
  });

  describe('GET /estaciones/:id/bicicletas', () => {
    const ruta = `/estaciones/${ESTACION}/bicicletas?gestorId=${GESTOR}`;

    it('devuelve 200 con las bicicletas', async () => {
      puerto.listarBicicletas.mockResolvedValue({
        ok: true,
        bicicletas: [bicicleta],
      });

      await request(app.getHttpServer())
        .get(ruta)
        .expect(200)
        .expect([bicicleta]);
      expect(puerto.listarBicicletas).toHaveBeenCalledWith({
        gestorId: GESTOR,
        estacionId: ESTACION,
      });
    });

    it('estación no encontrada devuelve 404', async () => {
      puerto.listarBicicletas.mockResolvedValue(
        fallo('ESTACION_NO_ENCONTRADA'),
      );
      await request(app.getHttpServer()).get(ruta).expect(404);
    });
  });

  describe('GET /bicicletas/:id', () => {
    const ruta = `/bicicletas/${BICICLETA}?gestorId=${GESTOR}`;

    it('devuelve 200 con la bicicleta', async () => {
      puerto.obtenerBicicleta.mockResolvedValue({ ok: true, bicicleta });

      await request(app.getHttpServer())
        .get(ruta)
        .expect(200)
        .expect(bicicleta);
      expect(puerto.obtenerBicicleta).toHaveBeenCalledWith({
        gestorId: GESTOR,
        id: BICICLETA,
      });
    });

    it('no encontrada devuelve 404', async () => {
      puerto.obtenerBicicleta.mockResolvedValue(
        fallo('BICICLETA_NO_ENCONTRADA'),
      );
      await request(app.getHttpServer()).get(ruta).expect(404);
    });
  });

  it.each([
    ['id de bicicleta no válido', `/bicicletas/abc?gestorId=${GESTOR}`],
    ['detalle sin gestorId', `/bicicletas/${BICICLETA}`],
    [
      'id de estación no válido',
      `/estaciones/abc/bicicletas?gestorId=${GESTOR}`,
    ],
    ['listado sin gestorId', `/estaciones/${ESTACION}/bicicletas`],
  ])('%s devuelve 400 sin llamar a estaciones', async (_caso, ruta) => {
    await request(app.getHttpServer()).get(ruta).expect(400);
    expect(puerto.obtenerBicicleta).not.toHaveBeenCalled();
    expect(puerto.listarBicicletas).not.toHaveBeenCalled();
  });

  it('estaciones no responde devuelve 503 en los tres endpoints', async () => {
    const caido = new Error('timeout');
    puerto.altaBicicleta.mockRejectedValue(caido);
    puerto.listarBicicletas.mockRejectedValue(caido);
    puerto.obtenerBicicleta.mockRejectedValue(caido);
    const http = request(app.getHttpServer());

    await http.post('/bicicletas').send(cuerpo).expect(503);
    await http
      .get(`/estaciones/${ESTACION}/bicicletas?gestorId=${GESTOR}`)
      .expect(503);
    await http.get(`/bicicletas/${BICICLETA}?gestorId=${GESTOR}`).expect(503);
  });
});

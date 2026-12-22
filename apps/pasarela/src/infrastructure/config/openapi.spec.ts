import { Controller, Get, INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { configurarOpenApi, ESQUEMA_JWT } from './openapi';

// Controlador mínimo: solo para que el documento tenga alguna ruta
@Controller('prueba')
class PruebaController {
  @Get()
  responder(): string {
    return 'ok';
  }
}

interface DocumentoOpenApi {
  info: { title: string; version: string };
  paths: Record<string, unknown>;
  components: {
    securitySchemes: Record<string, { type: string; scheme: string }>;
  };
}

describe('configurarOpenApi', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [PruebaController],
    }).compile();
    app = moduleRef.createNestApplication();
    configurarOpenApi(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('publica Swagger UI en /api', () =>
    request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Content-Type', /html/));

  it('publica el documento en /api-json con título, rutas y el esquema bearer', async () => {
    const respuesta = await request(app.getHttpServer())
      .get('/api-json')
      .expect(200);
    const documento = respuesta.body as DocumentoOpenApi;

    expect(documento.info.title).toBe('CicloHub · API de la pasarela');
    expect(documento.paths).toHaveProperty('/prueba');
    expect(documento.components.securitySchemes[ESQUEMA_JWT]).toMatchObject({
      type: 'http',
      scheme: 'bearer',
    });
  });
});

import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { PasarelaModule } from '../src/pasarela.module';
import { EstacionesPort } from '../src/domain/ports/estaciones.port';
import { ESTACIONES_CLIENT } from '../src/infrastructure/config/tokens';
import { configurarOpenApi } from '../src/infrastructure/config/openapi';

interface DocumentoOpenApi {
  paths: Record<string, Record<string, { responses: Record<string, unknown> }>>;
  components: { securitySchemes: Record<string, { scheme: string }> };
}

describe('OpenAPI de la pasarela (e2e)', () => {
  let app: INestApplication<App>;
  let documento: DocumentoOpenApi;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [PasarelaModule],
    })
      .overrideProvider(ESTACIONES_CLIENT)
      .useValue({})
      .overrideProvider(EstacionesPort)
      .useValue({})
      .compile();
    app = moduleRef.createNestApplication();
    configurarOpenApi(app);
    await app.init();
    const respuesta = await request(app.getHttpServer())
      .get('/api-json')
      .expect(200);
    documento = respuesta.body as DocumentoOpenApi;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api sirve Swagger UI', () =>
    request(app.getHttpServer())
      .get('/api')
      .expect(200)
      .expect('Content-Type', /html/));

  it.each([
    ['/health', 'get', ['200']],
    ['/estaciones/health', 'get', ['200', '503']],
    ['/estaciones', 'post', ['201', '400', '409', '503']],
    ['/estaciones', 'get', ['200', '400', '503']],
    ['/estaciones/{id}', 'get', ['200', '400', '404', '503']],
    ['/estaciones/{id}/disponibilidad', 'get', ['200', '400', '404', '503']],
    ['/estaciones/{id}/bicicletas', 'get', ['200', '400', '404', '503']],
    ['/bicicletas', 'post', ['201', '400', '404', '409', '503']],
    ['/bicicletas/{id}', 'get', ['200', '400', '404', '503']],
  ])('%s (%s) documenta %j', (ruta, metodo, codigos) => {
    const operacion = documento.paths[ruta][metodo];
    expect(Object.keys(operacion.responses).sort()).toEqual(codigos);
  });

  it('deja preparado el esquema bearer para el JWT', () => {
    expect(documento.components.securitySchemes.jwt.scheme).toBe('bearer');
  });
});

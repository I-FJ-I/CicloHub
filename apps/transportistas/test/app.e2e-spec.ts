import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { CONFIGURACION } from '../src/infrastructure/config/configuracion';
import { configurarVistas } from '../src/infrastructure/config/vistas';
import { TransportistasModule } from '../src/transportistas.module';

describe('Transportistas (e2e)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [TransportistasModule],
    })
      .overrideProvider(CONFIGURACION)
      .useValue({})
      .compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configurarVistas(app, join(__dirname, '..', 'src'));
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

  it('GET / → página de inicio con el layout y los partials', async () => {
    const { text } = await request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /html/);

    expect(text).toContain('<title>Inicio · CicloHub Transportistas</title>');
    expect(text).toContain('<header');
    expect(text).toContain('aria-label="Principal"');
    expect(text).toContain('<main id="contenido"');
    expect(text).toContain('<footer');
  });
});

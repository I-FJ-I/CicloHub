import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { EstacionesModule } from '../src/estaciones.module';
import { BusEventosPort } from '../src/domain/ports/bus-eventos.port';
import { REDIS } from '@app/redis';

describe('Estaciones (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [EstacionesModule],
    })
      .overrideProvider(BusEventosPort)
      .useValue({ publish: jest.fn() })
      .overrideProvider(REDIS)
      .useValue({ close: jest.fn() })
      .compile();
    app = moduleRef.createNestApplication();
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
});

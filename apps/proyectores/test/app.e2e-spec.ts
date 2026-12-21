import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { REDIS } from '../src/infrastructure/config/redis.provider';
import { ProyectoresModule } from '../src/proyectores.module';

describe('Proyectores (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    // Sin Redis en el job test-unit: se sustituye el cliente por un doble
    const moduleRef = await Test.createTestingModule({
      imports: [ProyectoresModule],
    })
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

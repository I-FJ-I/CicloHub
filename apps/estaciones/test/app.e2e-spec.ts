import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types';
import { EstacionesModule } from '../src/estaciones.module';
import { BusEventosPort } from '../src/domain/ports/bus-eventos.port';
import { EstacionRepository } from '../src/domain/repositories/estacion.repository';
import { DATA_SOURCE } from '../src/infrastructure/config/tokens';
import { EstacionMemoryRepository } from '../src/infrastructure/persistence/estacion.memory.repository';
import { REDIS } from '@app/redis';
import { BicicletaRepository } from '../src/domain/repositories/bicicleta.repository';
import { BicicletaMemoryRepository } from '../src/infrastructure/persistence/bicicleta.memory.repository';

// Sin infraestructura: el e2e no necesita PostgreSQL, Redis ni Kafka. El
// adaptador de PostgreSQL se prueba en su test de integración.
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
      .overrideProvider(DATA_SOURCE)
      .useValue({ destroy: jest.fn() })
      .overrideProvider(EstacionRepository)
      .useClass(EstacionMemoryRepository)
      .overrideProvider(BicicletaRepository)
      .useClass(BicicletaMemoryRepository)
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

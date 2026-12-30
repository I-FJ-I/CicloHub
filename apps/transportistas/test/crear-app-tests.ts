// SOLO PARA TESTS. La app real la arranca src/main.ts, que no usa este fichero.

import { join } from 'node:path';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { TransportistasRepository } from '../src/domain/repositories/transportistas.repository';
import {
  CONFIGURACION,
  type Configuracion,
} from '../src/infrastructure/config/configuracion';
import { configurarSesion } from '../src/infrastructure/config/sesion';
import { configurarVistas } from '../src/infrastructure/config/vistas';
import { TransportistasModule } from '../src/transportistas.module';
import { TransportistasMemoryRepository } from '../src/infrastructure/persistence/transportistas.memory.repository';
import { ok } from '@app/core';
import { EstacionesPort } from '../src/domain/ports/estaciones.port';
import { InscripcionesRepository } from '../src/domain/repositories/inscripciones.repository';
import { InscripcionesMemoryRepository } from '../src/infrastructure/persistence/inscripciones.memory.repository';

export const CONFIGURACION_TEST: Configuracion = {
  pasarelaUrl: 'http://pasarela.invalid',
  datosUrl: 'http://datos.invalid',
  gestorId: '3f1c2b9e-1a2b-4c3d-8e9f-0a1b2c3d4e5f',
  sessionSecret: 'secreto-de-los-tests-0123456789-abcdef',
};

// Levanta la app como en main.ts (vistas, sesión y filtro), pero con un
// repositorio en memoria, sin red y con una pasarela como doble.
export async function crearAppDeTest(
  plantarSesion?: (app: NestExpressApplication) => void,
) {
  const repositorio = new TransportistasMemoryRepository();
  const inscripciones = new InscripcionesMemoryRepository();
  const estaciones = {
    listar: jest.fn().mockResolvedValue(ok([])),
    obtener: jest.fn(),
    disponibilidad: jest.fn(),
  };

  const moduleRef = await Test.createTestingModule({
    imports: [TransportistasModule],
  })
    .overrideProvider(CONFIGURACION)
    .useValue(CONFIGURACION_TEST)
    .overrideProvider(TransportistasRepository)
    .useValue(repositorio)
    .overrideProvider(InscripcionesRepository)
    .useValue(inscripciones)
    .overrideProvider(EstacionesPort)
    .useValue(estaciones)
    .compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>();
  configurarVistas(app, join(__dirname, '..', 'src'));
  configurarSesion(app, CONFIGURACION_TEST);
  plantarSesion?.(app);
  await app.init();
  return { app, repositorio, inscripciones, estaciones };
}

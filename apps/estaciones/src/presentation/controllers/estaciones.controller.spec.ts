import { CODIGO_LIMITE_PLAN } from '@app/messaging-contracts';
import type { AltaEstacionPeticion } from '@app/messaging-contracts';
import { EstacionesService } from '../../application/services/servicio-estaciones';
import { EstacionMemoryRepository } from '../../infrastructure/persistence/estacion.memory.repository';
import { EstacionesController } from './estaciones.controller';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const peticion = (
  cambios: Partial<AltaEstacionPeticion> = {},
): AltaEstacionPeticion => ({
  gestorId: MURCIA,
  plan: 'BASICO',
  nombre: 'Plaza Circular',
  capacidad: 20,
  lat: 37.99,
  lon: -1.13,
  ...cambios,
});

describe('EstacionesController', () => {
  let controller: EstacionesController;

  beforeEach(() => {
    controller = new EstacionesController(
      new EstacionesService(new EstacionMemoryRepository()),
    );
  });

  it('responde al patrón de salud con su estado', () => {
    expect(controller.health()).toEqual({
      status: 'UP',
      servicio: 'estaciones',
    });
  });

  it('alta válida: devuelve la estación creada con su id', async () => {
    const r = await controller.alta(peticion());

    expect(r).toMatchObject({
      ok: true,
      estacion: {
        gestorId: MURCIA,
        nombre: 'Plaza Circular',
        capacidad: 20,
        lat: 37.99,
        lon: -1.13,
      },
    });
    expect(r.ok && r.estacion.id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('datos inválidos: devuelve el código del error de dominio', async () => {
    const r = await controller.alta(peticion({ lat: 100 }));

    expect(!r.ok && r.error.codigo).toBe('LATITUD_INVALIDA');
  });

  it('plan Básico: la undécima estación devuelve el código del límite', async () => {
    for (let i = 0; i < 10; i += 1) {
      await controller.alta(peticion({ nombre: `Estación ${i}` }));
    }

    const r = await controller.alta(peticion());

    expect(!r.ok && r.error.codigo).toBe(CODIGO_LIMITE_PLAN);
  });
});

import {
  CODIGO_ESTACION_NO_ENCONTRADA,
  CODIGO_LIMITE_PLAN,
} from '@app/messaging-contracts';
import type { DarDeAltaEstacionComando } from '@app/messaging-contracts';
import { PublicadorEventos } from '../../application/services/publicador-eventos';
import { EstacionesService } from '../../application/services/servicio-estaciones';
import { EstacionMemoryRepository } from '../../infrastructure/persistence/estacion.memory.repository';
import { EstacionesController } from './estaciones.controller';
import { BusEventosPort } from '../../domain/ports/bus-eventos.port';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const peticion = (
  cambios: Partial<DarDeAltaEstacionComando> = {},
): DarDeAltaEstacionComando => ({
  gestorId: MURCIA,
  plan: 'BASICO',
  nombre: 'Plaza Circular',
  capacidad: 20,
  lat: 37.99,
  lon: -1.13,
  ...cambios,
});

class BusEventosFalso extends BusEventosPort {
  publicados: { nombre: string; payload: object }[] = [];

  publish(nombre: string, payload: object): Promise<void> {
    this.publicados.push({ nombre, payload });
    return Promise.resolve();
  }
}

describe('EstacionesController', () => {
  let controller: EstacionesController;
  let busEventos: BusEventosFalso;

  beforeEach(() => {
    busEventos = new BusEventosFalso();
    controller = new EstacionesController(
      new EstacionesService(
        new EstacionMemoryRepository(),
        new PublicadorEventos(busEventos),
      ),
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

  describe('consultas', () => {
    const CARTAGENA = '7a8b9c0d-1e2f-4a3b-9c4d-5e6f7a8b9c0d';

    const idDeAlta = async (gestorId: string): Promise<string> => {
      const r = await controller.alta(peticion({ gestorId }));
      if (!r.ok) throw new Error('alta de prueba fallida');
      return r.estacion.id;
    };

    it('listar: devuelve las estaciones del gestor en el contrato', async () => {
      const id = await idDeAlta(MURCIA);
      await idDeAlta(CARTAGENA);

      const r = await controller.listar({ gestorId: MURCIA });

      expect(r).toEqual({
        ok: true,
        estaciones: [
          {
            id,
            gestorId: MURCIA,
            nombre: 'Plaza Circular',
            capacidad: 20,
            lat: 37.99,
            lon: -1.13,
          },
        ],
      });
    });

    it('listar: gestorId inválido devuelve su código', async () => {
      const r = await controller.listar({ gestorId: 'murcia' });

      expect(!r.ok && r.error.codigo).toBe('GESTOR_ID_INVALIDO');
    });

    it('obtener: devuelve la estación del gestor', async () => {
      const id = await idDeAlta(MURCIA);

      const r = await controller.obtener({ gestorId: MURCIA, id });

      expect(r.ok && r.estacion.id).toBe(id);
    });

    it('obtener: la de otro gestor devuelve no encontrada', async () => {
      const id = await idDeAlta(CARTAGENA);

      const r = await controller.obtener({ gestorId: MURCIA, id });

      expect(!r.ok && r.error.codigo).toBe(CODIGO_ESTACION_NO_ENCONTRADA);
    });

    it('obtener: id inválido devuelve su código', async () => {
      const r = await controller.obtener({ gestorId: MURCIA, id: 'abc' });

      expect(!r.ok && r.error.codigo).toBe('ESTACION_ID_INVALIDO');
    });
  });
});

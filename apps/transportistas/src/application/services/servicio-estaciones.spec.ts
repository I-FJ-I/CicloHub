import { err, ok } from '@app/core';
import {
  DisponibilidadNoCalculadaError,
  EstacionIdInvalidoError,
  EstacionNoEncontradaError,
  PasarelaNoDisponibleError,
} from '../../domain/errores';
import type { EstacionId } from '../../domain/value-objects/estacion-id';
import { InscripcionesMemoryRepository } from '../../infrastructure/persistence/inscripciones.memory.repository';
import { EstacionesService } from './servicio-estaciones';

const TRANSPORTISTA = 7;
const OTRO_TRANSPORTISTA = 8;
const circular = {
  id: '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
  nombre: 'Plaza Circular',
  capacidad: 20,
};
const campus = {
  id: '1c9d7e5f-2b4a-4c6d-9e8f-7a6b5c4d3e2f',
  nombre: 'Campus',
  capacidad: 10,
};

function crear() {
  const estaciones = {
    listar: jest.fn().mockResolvedValue(ok([circular, campus])),
    obtener: jest.fn().mockResolvedValue(ok(circular)),
    disponibilidad: jest.fn().mockResolvedValue(ok({ bicis: 3, libres: 17 })),
  };
  const inscripciones = new InscripcionesMemoryRepository();
  const servicio = new EstacionesService(estaciones, inscripciones);
  const guardadas = () =>
    inscripciones.filas.map((f) => [f.transportistaId, f.estacionId.valor]);
  return { estaciones, inscripciones, servicio, guardadas };
}

describe('EstacionesService', () => {
  describe('listar', () => {
    it('marca solo las estaciones en las que está inscrito el transportista', async () => {
      const { servicio } = crear();
      await servicio.inscribir(TRANSPORTISTA, circular.id);
      await servicio.inscribir(OTRO_TRANSPORTISTA, campus.id);

      const r = await servicio.listar(TRANSPORTISTA);

      expect(r.ok && r.value).toEqual([
        { ...circular, inscrita: true },
        { ...campus, inscrita: false },
      ]);
    });

    it('pasa el nombre buscado al puerto', async () => {
      const { servicio, estaciones } = crear();

      await servicio.listar(TRANSPORTISTA, 'circular');

      expect(estaciones.listar).toHaveBeenCalledWith('circular');
    });

    it('si la pasarela no está disponible devuelve su error', async () => {
      const { servicio, estaciones } = crear();
      const error = new PasarelaNoDisponibleError();
      estaciones.listar.mockResolvedValue(err(error));

      expect(await servicio.listar(TRANSPORTISTA)).toEqual(err(error));
    });
  });

  describe('estacionesTransportista', () => {
    it('da el estado de cada estación inscrita, y el fallo de una no afecta a las demás', async () => {
      const { servicio, estaciones } = crear();
      const sinCalcular = {
        id: 'aaaaaaaa-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
        nombre: 'Recién creada',
        capacidad: 10,
      };
      const caida = {
        id: 'bbbbbbbb-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
        nombre: 'Con fallo',
        capacidad: 10,
      };
      const idBorrada = 'cccccccc-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
      estaciones.listar.mockResolvedValue(
        ok([circular, campus, sinCalcular, caida]),
      );
      estaciones.disponibilidad.mockImplementation((id: EstacionId) => {
        if (id.valor === sinCalcular.id) {
          return Promise.resolve(err(new DisponibilidadNoCalculadaError()));
        }
        if (id.valor === caida.id) {
          return Promise.resolve(err(new PasarelaNoDisponibleError()));
        }
        return Promise.resolve(ok({ bicis: 3, libres: 17 }));
      });

      await servicio.inscribir(TRANSPORTISTA, sinCalcular.id);
      await servicio.inscribir(TRANSPORTISTA, caida.id);
      await servicio.inscribir(TRANSPORTISTA, idBorrada);
      await servicio.inscribir(TRANSPORTISTA, circular.id);

      const r = await servicio.estacionesTransportista(TRANSPORTISTA);

      expect(r.ok && r.value).toEqual([
        { estado: 'sin-calcular', id: sinCalcular.id, nombre: 'Recién creada' },
        { estado: 'no-consultable', id: caida.id, nombre: 'Con fallo' },
        { estado: 'no-disponible', id: idBorrada },
        {
          estado: 'calculada',
          id: circular.id,
          nombre: 'Plaza Circular',
          bicis: 3,
          libres: 17,
        },
      ]);
      // Tres llamadas: la que ya no existe no se consulta
      expect(estaciones.disponibilidad).toHaveBeenCalledTimes(3);
    });

    it('si falla el listado devuelve el error, no estaciones «no disponibles»', async () => {
      const { servicio, estaciones } = crear();
      const error = new PasarelaNoDisponibleError();
      await servicio.inscribir(TRANSPORTISTA, circular.id);
      estaciones.listar.mockResolvedValue(err(error));

      expect(await servicio.estacionesTransportista(TRANSPORTISTA)).toEqual(
        err(error),
      );
    });
  });

  describe('inscribir', () => {
    it('repetirlo no falla ni duplica', async () => {
      const { servicio, guardadas } = crear();

      await servicio.inscribir(TRANSPORTISTA, circular.id);
      const r = await servicio.inscribir(TRANSPORTISTA, circular.id);

      expect(r.ok).toBe(true);
      expect(guardadas()).toEqual([[TRANSPORTISTA, circular.id]]);
    });

    it('con dos peticiones simultáneas solo guarda una', async () => {
      const { servicio, guardadas } = crear();

      await Promise.all([
        servicio.inscribir(TRANSPORTISTA, circular.id),
        servicio.inscribir(TRANSPORTISTA, circular.id),
      ]);

      expect(guardadas()).toEqual([[TRANSPORTISTA, circular.id]]);
    });

    it.each([
      ['no existe', new EstacionNoEncontradaError()],
      ['no se puede comprobar', new PasarelaNoDisponibleError()],
    ])('si la estación %s no guarda nada', async (_caso, error) => {
      const { servicio, estaciones, guardadas } = crear();
      estaciones.obtener.mockResolvedValue(err(error));

      const r = await servicio.inscribir(TRANSPORTISTA, circular.id);

      expect(r).toEqual(err(error));
      expect(guardadas()).toEqual([]);
    });

    it('con un id no válido da error sin llamar a la pasarela', async () => {
      const { servicio, estaciones } = crear();

      const r = await servicio.inscribir(TRANSPORTISTA, 'abc');

      expect(!r.ok && r.error).toBeInstanceOf(EstacionIdInvalidoError);
      expect(estaciones.obtener).not.toHaveBeenCalled();
    });
  });

  describe('desinscribir', () => {
    it('borra solo esa inscripción, aunque la estación ya no exista', async () => {
      const { servicio, estaciones, guardadas } = crear();
      await servicio.inscribir(TRANSPORTISTA, circular.id);
      await servicio.inscribir(TRANSPORTISTA, campus.id);
      await servicio.inscribir(OTRO_TRANSPORTISTA, circular.id);
      estaciones.obtener.mockResolvedValue(
        err(new EstacionNoEncontradaError()),
      );

      const r = await servicio.desinscribir(TRANSPORTISTA, circular.id);

      expect(r.ok).toBe(true);
      expect(guardadas()).toEqual([
        [TRANSPORTISTA, campus.id],
        [OTRO_TRANSPORTISTA, circular.id],
      ]);
    });

    it('si no estaba inscrito no falla', async () => {
      const { servicio } = crear();

      const r = await servicio.desinscribir(TRANSPORTISTA, circular.id);

      expect(r.ok).toBe(true);
    });

    it('con un id no válido da error', async () => {
      const r = await crear().servicio.desinscribir(TRANSPORTISTA, 'abc');

      expect(!r.ok && r.error).toBeInstanceOf(EstacionIdInvalidoError);
    });
  });
});

import type { Result } from '@app/core';
import type { Bicicleta } from '../../domain/aggregates/bicicleta';
import type { AltaBicicletaCmd } from '../../domain/ports/servicio-bicicletas.port';
import { BicicletaMemoryRepository } from '../../infrastructure/persistence/bicicleta.memory.repository';
import { EstacionMemoryRepository } from '../../infrastructure/persistence/estacion.memory.repository';
import { PublicadorEventos } from './publicador-eventos';
import { BicicletasService } from './servicio-bicicletas';
import { EstacionesService } from './servicio-estaciones';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const NO_EXISTE = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

describe('BicicletasService', () => {
  const publish = jest.fn();
  let estaciones: EstacionesService;
  let servicio: BicicletasService;

  beforeEach(() => {
    publish.mockReset().mockResolvedValue(undefined);
    const repositorioEstaciones = new EstacionMemoryRepository();
    const publicador = new PublicadorEventos({ publish });
    estaciones = new EstacionesService(repositorioEstaciones, publicador);
    servicio = new BicicletasService(
      new BicicletaMemoryRepository(repositorioEstaciones),
      estaciones,
      publicador,
    );
  });

  const nuevaEstacion = async (): Promise<string> => {
    const r = await estaciones.altaEstacion({
      gestorId: GESTOR,
      plan: 'BASICO',
      nombre: 'Plaza Circular',
      capacidad: 20,
      lat: 37.99,
      lon: -1.13,
    });
    if (!r.ok) throw new Error('estación de prueba fallida');
    publish.mockClear();
    return r.value.id.id;
  };

  const alta = (estacionId: string, cambios: Partial<AltaBicicletaCmd> = {}) =>
    servicio.altaBicicleta({
      gestorId: GESTOR,
      plan: 'BASICO',
      codigo: 'MU-001',
      modelo: 'Urbana 3',
      estacionId,
      ...cambios,
    });

  describe('altaBicicleta', () => {
    it('publica el evento después de guardar', async () => {
      const estacionId = await nuevaEstacion();
      let alPublicar: Result<Bicicleta, unknown> | undefined;
      publish.mockImplementation(
        async (_evento: string, payload: { bicicletaId: string }) => {
          alPublicar = await servicio.obtenerBicicleta({
            gestorId: GESTOR,
            id: payload.bicicletaId,
          });
        },
      );

      const r = await alta(estacionId);

      expect(r.ok).toBe(true);
      expect(alPublicar).toEqual(r);
    });

    it('datos no válidos: devuelve el error y no publica', async () => {
      const r = await alta(await nuevaEstacion(), { codigo: '' });

      expect(!r.ok && r.error.codigo).toBe('CODIGO_BICICLETA_VACIO');
      expect(publish).not.toHaveBeenCalled();
    });

    it('estación que no existe: devuelve el error y no publica', async () => {
      const r = await alta(NO_EXISTE);

      expect(!r.ok && r.error.codigo).toBe('ESTACION_NO_ENCONTRADA');
      expect(publish).not.toHaveBeenCalled();
    });
  });

  describe('listarPorEstacion', () => {
    it('devuelve las bicicletas de la estación', async () => {
      const estacionId = await nuevaEstacion();
      await alta(estacionId);

      const r = await servicio.listarPorEstacion({
        gestorId: GESTOR,
        estacionId,
      });

      expect(r.ok && r.value.map((b) => b.codigo.valor)).toEqual(['MU-001']);
    });

    it('estación vacía: []', async () => {
      const r = await servicio.listarPorEstacion({
        gestorId: GESTOR,
        estacionId: await nuevaEstacion(),
      });

      expect(r.ok && r.value).toEqual([]);
    });

    it.each([
      ['id no válido', 'abc', 'ESTACION_ID_INVALIDO'],
      ['estación no encontrada', NO_EXISTE, 'ESTACION_NO_ENCONTRADA'],
    ])('%s: error, no []', async (_caso, estacionId, codigo) => {
      const r = await servicio.listarPorEstacion({
        gestorId: GESTOR,
        estacionId,
      });

      expect(!r.ok && r.error.codigo).toBe(codigo);
    });
  });

  describe('obtenerBicicleta', () => {
    it('devuelve la bicicleta del gestor', async () => {
      const creada = await alta(await nuevaEstacion());
      if (!creada.ok) throw new Error('bicicleta de prueba fallida');

      const r = await servicio.obtenerBicicleta({
        gestorId: GESTOR,
        id: creada.value.id.id,
      });

      expect(r).toEqual(creada);
    });

    it.each([
      ['gestor no válido', 'murcia', NO_EXISTE, 'GESTOR_ID_INVALIDO'],
      ['id no válido', GESTOR, 'abc', 'BICICLETA_ID_INVALIDO'],
      ['no encontrada', GESTOR, NO_EXISTE, 'BICICLETA_NO_ENCONTRADA'],
    ])('%s: error', async (_caso, gestorId, id, codigo) => {
      const r = await servicio.obtenerBicicleta({ gestorId, id });

      expect(!r.ok && r.error.codigo).toBe(codigo);
    });
  });
});

import { err, ok } from '@app/core';
import { Bicicleta } from '../../domain/aggregates/bicicleta';
import {
  BicicletaNoEncontradaError,
  EstacionNoEncontradaError,
  EstacionSinHuecosError,
} from '../../domain/errores';
import { BicicletasController } from './bicicletas.controller';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
const datos = {
  gestorId: GESTOR,
  codigo: 'MU-001',
  modelo: 'Urbana 3',
  estacionId: ESTACION,
};
const NO_EXISTE = '5c7d9e1f-2a3b-4c4d-8e5f-6a7b8c9d0e1f';

const bicicleta = (): Bicicleta => {
  const r = Bicicleta.crear(datos);
  if (!r.ok) throw new Error('bicicleta de prueba inválida');
  return r.value;
};

const enContrato = (b: Bicicleta) => ({
  id: b.id.id,
  ...datos,
  estado: 'DISPONIBLE',
  alta: b.alta.toISOString(),
});

describe('BicicletasController', () => {
  const servicio = {
    altaBicicleta: jest.fn(),
    listarPorEstacion: jest.fn(),
    obtenerBicicleta: jest.fn(),
  };
  const controller = new BicicletasController(servicio);

  beforeEach(() => jest.resetAllMocks());

  describe('alta', () => {
    const comando = { ...datos, plan: 'BASICO' as const };

    it('devuelve la bicicleta', async () => {
      const b = bicicleta();
      servicio.altaBicicleta.mockResolvedValue(ok(b));

      expect(await controller.alta(comando)).toEqual({
        ok: true,
        bicicleta: enContrato(b),
      });
      expect(servicio.altaBicicleta).toHaveBeenCalledWith(comando);
    });

    it('devuelve el código y el mensaje del error', async () => {
      servicio.altaBicicleta.mockResolvedValue(
        err(new EstacionSinHuecosError(ESTACION)),
      );

      expect(await controller.alta(comando)).toEqual({
        ok: false,
        error: {
          codigo: 'ESTACION_SIN_HUECOS',
          mensaje: `La estación ${ESTACION} no tiene huecos libres`,
        },
      });
    });
  });

  describe('listar', () => {
    const consulta = { gestorId: GESTOR, estacionId: ESTACION };

    it('devuelve las bicicletas', async () => {
      const b = bicicleta();
      servicio.listarPorEstacion.mockResolvedValue(ok([b]));

      expect(await controller.listar(consulta)).toEqual({
        ok: true,
        bicicletas: [enContrato(b)],
      });
      expect(servicio.listarPorEstacion).toHaveBeenCalledWith(consulta);
    });

    it('devuelve el error', async () => {
      servicio.listarPorEstacion.mockResolvedValue(
        err(new EstacionNoEncontradaError(ESTACION)),
      );

      const r = await controller.listar(consulta);

      expect(!r.ok && r.error.codigo).toBe('ESTACION_NO_ENCONTRADA');
    });
  });

  describe('obtener', () => {
    it('devuelve la bicicleta asociada al id', async () => {
      const b = bicicleta();
      const consulta = { gestorId: GESTOR, id: b.id.id };
      servicio.obtenerBicicleta.mockResolvedValue(ok(b));

      expect(await controller.obtener(consulta)).toEqual({
        ok: true,
        bicicleta: enContrato(b),
      });
      expect(servicio.obtenerBicicleta).toHaveBeenCalledWith(consulta);
    });

    it('devuelve el error', async () => {
      servicio.obtenerBicicleta.mockResolvedValue(
        err(new BicicletaNoEncontradaError(NO_EXISTE)),
      );

      const r = await controller.obtener({ gestorId: GESTOR, id: NO_EXISTE });

      expect(!r.ok && r.error.codigo).toBe('BICICLETA_NO_ENCONTRADA');
    });
  });
});

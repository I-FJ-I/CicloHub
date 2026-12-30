import { ConflictException, NotFoundException } from '@nestjs/common';
import {
  CODIGO_BICICLETA_NO_ENCONTRADA,
  CODIGO_ESTACION_SIN_HUECOS,
} from '@app/messaging-contracts';
import type { EstacionesPort } from '../../domain/ports/estaciones.port';
import { BicicletasController } from './bicicletas.controller';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ID = '5c7d9e1f-2a3b-4c4d-8e5f-6a7b8c9d0e1f';

describe('BicicletasController (pasarela)', () => {
  const puerto = { altaBicicleta: jest.fn(), obtenerBicicleta: jest.fn() };
  const controller = new BicicletasController(
    puerto as unknown as EstacionesPort,
  );
  const dto = {
    gestorId: GESTOR,
    plan: 'BASICO' as const,
    codigo: 'MU-001',
    modelo: 'Urbana 3',
    estacionId: '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
  };

  beforeEach(() => jest.resetAllMocks());

  describe('alta', () => {
    it('alta: pasa el DTO al puerto y devuelve la bicicleta', async () => {
      const bicicleta = { id: ID, codigo: 'MU-001' };
      puerto.altaBicicleta.mockResolvedValue({ ok: true, bicicleta });

      expect(await controller.alta(dto)).toBe(bicicleta);
      expect(puerto.altaBicicleta).toHaveBeenCalledWith(dto);
    });

    it('alta rechazada por una regla → 409', async () => {
      puerto.altaBicicleta.mockResolvedValue({
        ok: false,
        error: { codigo: CODIGO_ESTACION_SIN_HUECOS, mensaje: 'llena' },
      });

      await expect(controller.alta(dto)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });
  });

  describe('obtener', () => {
    it('detalle: pasa gestor e id al puerto y devuelve la bicicleta', async () => {
      const bicicleta = { id: ID, codigo: 'MU-001' };
      puerto.obtenerBicicleta.mockResolvedValue({ ok: true, bicicleta });

      expect(await controller.obtener({ id: ID }, { gestorId: GESTOR })).toBe(
        bicicleta,
      );
      expect(puerto.obtenerBicicleta).toHaveBeenCalledWith({
        gestorId: GESTOR,
        id: ID,
      });
    });

    it('detalle de una bicicleta que no existe → 404', async () => {
      puerto.obtenerBicicleta.mockResolvedValue({
        ok: false,
        error: { codigo: CODIGO_BICICLETA_NO_ENCONTRADA, mensaje: 'no existe' },
      });

      await expect(
        controller.obtener({ id: ID }, { gestorId: GESTOR }),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});

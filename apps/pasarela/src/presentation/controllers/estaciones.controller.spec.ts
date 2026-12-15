import {
  BadRequestException,
  ConflictException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CODIGO_LIMITE_PLAN } from '@app/messaging-contracts';
import { AltaEstacionDto } from '../../application/dto/alta-estacion.dto';
import { EstacionesController } from './estaciones.controller';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

describe('EstacionesController (pasarela)', () => {
  const crear = (puerto: { salud?: jest.Mock; alta?: jest.Mock }) =>
    new EstacionesController({
      salud: puerto.salud ?? jest.fn(),
      alta: puerto.alta ?? jest.fn(),
    });

  describe('GET /estaciones/health', () => {
    it('devuelve el estado que informa el puerto', async () => {
      const estado = { status: 'UP' as const, servicio: 'estaciones' };
      await expect(
        crear({ salud: jest.fn().mockResolvedValue(estado) }).health(),
      ).resolves.toEqual(estado);
    });

    it('responde 503 si el puerto falla', async () => {
      await expect(
        crear({
          salud: jest.fn().mockRejectedValue(new Error('timeout')),
        }).health(),
      ).rejects.toBeInstanceOf(ServiceUnavailableException);
    });
  });

  describe('POST /estaciones', () => {
    const dto = Object.assign(new AltaEstacionDto(), {
      gestorId: GESTOR,
      plan: 'BASICO',
      nombre: 'Plaza Circular',
      capacidad: 20,
      lat: 37.99,
      lon: -1.13,
    });

    it('devuelve la estación creada y pasa el DTO al puerto', async () => {
      const estacion = { id: 'id-1', ...dto };
      const alta = jest.fn().mockResolvedValue({ ok: true, estacion });
      await expect(crear({ alta }).alta(dto)).resolves.toEqual(estacion);
      expect(alta).toHaveBeenCalledWith(dto);
    });

    it('límite del plan → 409', async () => {
      const alta = jest.fn().mockResolvedValue({
        ok: false,
        error: { codigo: CODIGO_LIMITE_PLAN, mensaje: 'límite' },
      });
      await expect(crear({ alta }).alta(dto)).rejects.toBeInstanceOf(
        ConflictException,
      );
    });

    it.each([
      'GESTOR_ID_INVALIDO',
      'NOMBRE_VACIO',
      'NOMBRE_DEMASIADO_LARGO',
      'CAPACIDAD_INVALIDA',
      'LATITUD_INVALIDA',
      'LONGITUD_INVALIDA',
    ])('error de dominio %s → 400', async (codigo) => {
      const alta = jest.fn().mockResolvedValue({
        ok: false,
        error: { codigo, mensaje: 'dato inválido' },
      });
      await expect(crear({ alta }).alta(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('estaciones no responde → 503', async () => {
      const alta = jest.fn().mockRejectedValue(new Error('timeout'));
      await expect(crear({ alta }).alta(dto)).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });
  });
});

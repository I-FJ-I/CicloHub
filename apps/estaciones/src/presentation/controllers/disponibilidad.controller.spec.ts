import { CODIGO_DISPONIBILIDAD_NO_CALCULADA } from '@app/messaging-contracts';
import { ServicioDisponibilidad } from '../../application/services/servicio-disponibilidad';
import { DisponibilidadController } from './disponibilidad.controller';
import { err, ok } from '@app/core';
import { DisponibilidadNoCalculadaError } from '../../domain/errores';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESTACION = '0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70';

describe('DisponibilidadController', () => {
  const crear = (resultado: unknown) => {
    const obtenerDisponibilidad = jest.fn().mockResolvedValue(resultado);
    const servicio = {
      obtenerDisponibilidad,
    } as unknown as ServicioDisponibilidad;
    return {
      controller: new DisponibilidadController(servicio),
      obtenerDisponibilidad,
    };
  };

  it('pasa la consulta al servicio y devuelve la disponibilidad', async () => {
    const { controller, obtenerDisponibilidad } = crear(
      ok({ bicis: 0, libres: 20, estado: 'ABIERTA' }),
    );

    const r = await controller.obtener({ gestorId: MURCIA, id: ESTACION });

    expect(r).toEqual({
      ok: true,
      disponibilidad: { bicis: 0, libres: 20, estado: 'ABIERTA' },
    });
    expect(obtenerDisponibilidad).toHaveBeenCalledWith({
      gestorId: MURCIA,
      id: ESTACION,
    });
  });

  it('traduce el error de dominio a { codigo, mensaje }', async () => {
    const { controller } = crear(
      err(new DisponibilidadNoCalculadaError(ESTACION)),
    );

    const r = await controller.obtener({ gestorId: MURCIA, id: ESTACION });

    expect(r).toEqual({
      ok: false,
      error: {
        codigo: CODIGO_DISPONIBILIDAD_NO_CALCULADA,
        mensaje: `La disponibilidad de la estación ${ESTACION} aún no está calculada`,
      },
    });
  });
});

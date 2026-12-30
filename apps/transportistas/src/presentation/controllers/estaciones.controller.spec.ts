import type { Request } from 'express';
import { err, ok } from '@app/core';
import type { EstacionesService } from '../../application/services/servicio-estaciones';
import {
  EstacionIdInvalidoError,
  EstacionNoEncontradaError,
  PasarelaNoDisponibleError,
} from '../../domain/errores';
import { EstacionesController } from './estaciones.controller';

const ID = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
const req = {
  session: { usuario: { id: 7, nombre: 'Jesús Sánchez' } },
} as unknown as Request;

function crear() {
  const servicio = {
    inscribir: jest.fn().mockResolvedValue(ok(undefined)),
    desinscribir: jest.fn().mockResolvedValue(ok(undefined)),
  };
  const controlador = new EstacionesController(
    servicio as unknown as EstacionesService,
  );
  return { servicio, controlador };
}

describe('EstacionesController', () => {
  it('inscribe al transportista de la sesión', async () => {
    const { servicio, controlador } = crear();

    const respuesta = await controlador.inscribir(ID, req);

    expect(servicio.inscribir).toHaveBeenCalledWith(7, ID);
    expect(respuesta).toEqual({ estacionId: ID, inscrita: true });
  });

  it('desinscribe al transportista de la sesión', async () => {
    const { servicio, controlador } = crear();

    const respuesta = await controlador.desinscribir(ID, req);

    expect(servicio.desinscribir).toHaveBeenCalledWith(7, ID);
    expect(respuesta).toEqual({ estacionId: ID, inscrita: false });
  });

  it.each([
    [400, new EstacionIdInvalidoError()],
    [404, new EstacionNoEncontradaError()],
    [503, new PasarelaNoDisponibleError()],
  ])('al inscribir, responde %i con su mensaje', async (status, error) => {
    const { servicio, controlador } = crear();
    servicio.inscribir.mockResolvedValue(err(error));

    await expect(controlador.inscribir(ID, req)).rejects.toMatchObject({
      status,
      message: error.mensaje,
    });
  });

  it('al desinscribir, un id no válido responde 400', async () => {
    const { servicio, controlador } = crear();
    servicio.desinscribir.mockResolvedValue(err(new EstacionIdInvalidoError()));

    await expect(controlador.desinscribir('abc', req)).rejects.toMatchObject({
      status: 400,
    });
  });
});

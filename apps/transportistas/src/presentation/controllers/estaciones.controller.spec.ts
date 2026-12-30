import type { Request, Response } from 'express';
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
    listar: jest.fn().mockResolvedValue(ok([])),
    inscribir: jest.fn().mockResolvedValue(ok(undefined)),
    desinscribir: jest.fn().mockResolvedValue(ok(undefined)),
  };
  const controlador = new EstacionesController(
    servicio as unknown as EstacionesService,
  );
  const res = { render: jest.fn(), status: jest.fn().mockReturnThis() };
  return { servicio, controlador, res, respuesta: res as unknown as Response };
}

describe('EstacionesController', () => {
  describe('inscribir', () => {
    it('inscribe al transportista de la sesión', async () => {
      const { servicio, controlador } = crear();

      const respuesta = await controlador.inscribir(ID, req);

      expect(servicio.inscribir).toHaveBeenCalledWith(7, ID);
      expect(respuesta).toEqual({ estacionId: ID, inscrita: true });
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
  });

  describe('desinscribir', () => {
    it('desinscribe al transportista de la sesión', async () => {
      const { servicio, controlador } = crear();

      const respuesta = await controlador.desinscribir(ID, req);

      expect(servicio.desinscribir).toHaveBeenCalledWith(7, ID);
      expect(respuesta).toEqual({ estacionId: ID, inscrita: false });
    });

    it('al desinscribir, un id no válido responde 400', async () => {
      const { servicio, controlador } = crear();
      servicio.desinscribir.mockResolvedValue(
        err(new EstacionIdInvalidoError()),
      );

      await expect(controlador.desinscribir('abc', req)).rejects.toMatchObject({
        status: 400,
      });
    });
  });

  describe('listar', () => {
    it('pinta las estaciones que coinciden con la búsqueda', async () => {
      const { servicio, controlador, res, respuesta } = crear();
      const estaciones = [
        { id: ID, nombre: 'Plaza Circular', capacidad: 20, inscrita: true },
      ];
      servicio.listar.mockResolvedValue(ok(estaciones));

      await controlador.listar(' circular ', req, respuesta);

      expect(servicio.listar).toHaveBeenCalledWith(7, 'circular');
      expect(res.render).toHaveBeenCalledWith('estaciones', {
        titulo: 'Estaciones',
        nombre: 'circular',
        estaciones,
      });
    });

    it('con el nombre repetido en la URL no filtra', async () => {
      const { servicio, controlador, respuesta } = crear();

      await controlador.listar(['a', 'b'] as unknown as string, req, respuesta);

      expect(servicio.listar).toHaveBeenCalledWith(7, '');
    });

    it('si la pasarela no responde pinta el aviso con 503 y conserva la búsqueda', async () => {
      const { servicio, controlador, res, respuesta } = crear();
      const error = new PasarelaNoDisponibleError();
      servicio.listar.mockResolvedValue(err(error));

      await controlador.listar('circular', req, respuesta);

      expect(res.status).toHaveBeenCalledWith(503);
      expect(res.render).toHaveBeenCalledWith('estaciones', {
        titulo: 'Estaciones',
        nombre: 'circular',
        error: error.mensaje,
      });
    });
  });
});

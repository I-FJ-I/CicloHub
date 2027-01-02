import type { Request, Response } from 'express';
import { err, ok } from '@app/core';
import type { EstacionesService } from '../../application/services/servicio-estaciones';
import { PasarelaNoDisponibleError } from '../../domain/errores';
import { PanelController } from './panel.controller';

const ID = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
const req = {
  session: { usuario: { id: 7, nombre: 'Jesús Sánchez' } },
} as unknown as Request;

function crear() {
  const servicio = { estacionesTransportista: jest.fn() };
  const res = { render: jest.fn(), status: jest.fn().mockReturnThis() };
  const controlador = new PanelController(
    servicio as unknown as EstacionesService,
  );
  return {
    servicio,
    res,
    pintar: () => controlador.panel(req, res as unknown as Response),
  };
}

describe('PanelController', () => {
  it('pinta el saludo y una fila por estación, con sus datos o un aviso', async () => {
    const { servicio, res, pintar } = crear();
    const nombre = 'Plaza Circular';
    servicio.estacionesTransportista.mockResolvedValue(
      ok([
        { estado: 'calculada', id: ID, nombre, libres: 17, bicis: 3 },
        { estado: 'sin-calcular', id: ID, nombre },
        { estado: 'no-consultable', id: ID, nombre },
        { estado: 'no-disponible', id: ID },
      ]),
    );

    await pintar();

    expect(servicio.estacionesTransportista).toHaveBeenCalledWith(7);
    expect(res.render).toHaveBeenCalledWith('panel', {
      titulo: 'Panel',
      nombre: 'Jesús Sánchez',
      estaciones: [
        { id: ID, titulo: nombre, libres: 17, bicis: 3 },
        {
          id: ID,
          titulo: nombre,
          aviso: expect.stringContaining('Aún no sabemos') as string,
        },
        {
          id: ID,
          titulo: nombre,
          aviso: expect.stringContaining('No hemos podido') as string,
        },
        {
          id: ID,
          titulo: 'Estación no disponible (9b2e4c6a)',
          aviso: expect.stringContaining('Ya no forma parte') as string,
        },
      ],
    });
  });

  it('si la pasarela no responde pinta el saludo y el aviso con 503', async () => {
    const { servicio, res, pintar } = crear();
    const error = new PasarelaNoDisponibleError();
    servicio.estacionesTransportista.mockResolvedValue(err(error));

    await pintar();

    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.render).toHaveBeenCalledWith('panel', {
      titulo: 'Panel',
      nombre: 'Jesús Sánchez',
      error: error.mensaje,
    });
  });
});

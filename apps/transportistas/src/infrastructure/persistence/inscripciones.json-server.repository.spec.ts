import type { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import type { Configuracion } from '../config/configuracion';
import { InscripcionesJsonServerRepository } from './inscripciones.json-server.repository';

const URL_INSCRIPCIONES = 'http://datos:3004/inscripciones';
const ID = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
const fila = { id: 5, transportistaId: 7, estacionId: ID };

function crear(http: Partial<Record<'get' | 'post' | 'delete', jest.Mock>>) {
  return new InscripcionesJsonServerRepository(
    http as unknown as HttpService,
    { datosUrl: 'http://datos:3004' } as Configuracion,
  );
}

function estacionId(): EstacionId {
  const r = EstacionId.crear(ID);
  if (!r.ok) throw new Error('id de prueba no válido');
  return r.value;
}

describe('InscripcionesJsonServerRepository', () => {
  it('lista las estaciones filtrando por el transportista', async () => {
    const get = jest.fn().mockReturnValue(of({ data: [fila] }));

    const ids = await crear({ get }).listarEstaciones(7);

    expect(get).toHaveBeenCalledWith(URL_INSCRIPCIONES, {
      params: { transportistaId: 7 },
    });
    expect(ids.map((id) => id.valor)).toEqual([ID]);
  });

  it.each([
    ['hay una fila', [fila], true],
    ['no hay ninguna', [], false],
  ])('existe: si %s devuelve %s', async (_caso, filas, esperado) => {
    const get = jest.fn().mockReturnValue(of({ data: filas }));

    expect(await crear({ get }).existe(7, estacionId())).toBe(esperado);
    expect(get).toHaveBeenCalledWith(URL_INSCRIPCIONES, {
      params: { transportistaId: 7, estacionId: ID },
    });
  });

  it('elimina por el id de la fila', async () => {
    const borrar = jest.fn().mockReturnValue(of({ data: {} }));
    const get = jest.fn().mockReturnValue(of({ data: [fila] }));

    await crear({ get, delete: borrar }).eliminar(7, estacionId());

    expect(borrar.mock.calls).toEqual([[`${URL_INSCRIPCIONES}/5`]]);
  });

  it('lanza un error técnico si json-server falla', async () => {
    const get = jest
      .fn()
      .mockReturnValue(throwError(() => new Error('connect ECONNREFUSED')));

    await expect(crear({ get }).listarEstaciones(7)).rejects.toThrow(
      'No se pudo usar json-server: connect ECONNREFUSED',
    );
  });

  it('lanza un error técnico si la fila guardada no es válida', async () => {
    const get = jest
      .fn()
      .mockReturnValue(of({ data: [{ ...fila, estacionId: 'roto' }] }));

    await expect(crear({ get }).listarEstaciones(7)).rejects.toThrow(
      `La inscripción ${fila.id} guardada no es válida`,
    );
  });
});

import type { HttpService } from '@nestjs/axios';
import { Logger } from '@nestjs/common';
import { AxiosError, type AxiosResponse } from 'axios';
import { of, throwError } from 'rxjs';
import {
  DisponibilidadNoCalculadaError,
  EstacionNoEncontradaError,
  PasarelaNoDisponibleError,
} from '../../domain/errores';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import type { Configuracion } from '../config/configuracion';
import { EstacionesHttpAdapter } from './estaciones.http.adapter';

const GESTOR_ID = '3f1c2b9e-1a2b-4c3d-8e9f-0a1b2c3d4e5f';
const ID = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';
const URL_ESTACIONES = 'http://pasarela:3000/estaciones';
const CON_GESTOR = { params: { gestorId: GESTOR_ID } };

// Lo que responde la pasarela
const respuesta = {
  id: ID,
  gestorId: GESTOR_ID,
  nombre: 'Plaza Circular',
  capacidad: 20,
  lat: 37.99,
  lon: -1.13,
};

// Lo que almacena la app
const estacion = { id: ID, nombre: 'Plaza Circular', capacidad: 20 };
const NOMBRES = ['Plaza Circular', 'Estación del Carmen', 'Campus'];

describe('EstacionesHttpAdapter', () => {
  function crear(get: jest.Mock) {
    return new EstacionesHttpAdapter(
      { get } as unknown as HttpService,
      {
        pasarelaUrl: 'http://pasarela:3000',
        gestorId: GESTOR_ID,
      } as Configuracion,
    );
  }

  function errorHttp(status: number) {
    return new AxiosError(
      `Request failed with status code ${status}`,
      undefined,
      undefined,
      undefined,
      { status } as AxiosResponse,
    );
  }

  function estacionId(): EstacionId {
    const r = EstacionId.crear(ID);
    if (!r.ok) throw new Error('id de prueba no válido');
    return r.value;
  }

  beforeEach(() => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation();
  });
  afterEach(() => jest.restoreAllMocks());

  describe('listar', () => {
    it('pide GET /estaciones con el gestor y se queda con id, nombre y capacidad', async () => {
      const get = jest.fn().mockReturnValue(of({ data: [respuesta] }));

      const r = await crear(get).listar();

      expect(get).toHaveBeenCalledWith(URL_ESTACIONES, CON_GESTOR);
      expect(r.ok && r.value).toEqual([estacion]);
    });

    it.each([
      ['parte del nombre', 'Circular', ['Plaza Circular']],
      ['otras mayúsculas', 'pLAZA', ['Plaza Circular']],
      ['sin la tilde que lleva', 'estacion', ['Estación del Carmen']],
      ['con una tilde que no lleva', 'cámpus', ['Campus']],
      ['espacios en los extremos', '  campus ', ['Campus']],
      ['algo que no está', 'Aeropuerto', []],
      ['nada', '', NOMBRES],
      ['solo espacios', '   ', NOMBRES],
    ])('busca por %s', async (_caso, nombre, esperadas) => {
      const data = NOMBRES.map((n) => ({ ...respuesta, nombre: n }));
      const get = jest.fn().mockReturnValue(of({ data }));

      const r = await crear(get).listar(nombre);

      expect(r.ok && r.value.map((e) => e.nombre)).toEqual(esperadas);
    });

    it.each([
      ['responde 503', errorHttp(503)],
      ['agota el tiempo', new AxiosError('timeout of 5000ms exceeded')],
      ['rechaza la conexión', new AxiosError('connect ECONNREFUSED')],
    ])('si la pasarela %s, no está disponible', async (_caso, error) => {
      const get = jest.fn().mockReturnValue(throwError(() => error));

      const r = await crear(get).listar();

      expect(!r.ok && r.error).toBeInstanceOf(PasarelaNoDisponibleError);
    });
  });

  describe('obtener', () => {
    it('pide GET /estaciones/:id con el gestor', async () => {
      const get = jest.fn().mockReturnValue(of({ data: respuesta }));

      const r = await crear(get).obtener(estacionId());

      expect(get).toHaveBeenCalledWith(`${URL_ESTACIONES}/${ID}`, CON_GESTOR);
      expect(r.ok && r.value).toEqual(estacion);
    });

    it.each([
      ['un 404 es que no existe', errorHttp(404), EstacionNoEncontradaError],
      [
        'otro fallo es que no está disponible',
        new AxiosError('connect ECONNREFUSED'),
        PasarelaNoDisponibleError,
      ],
    ])('%s', async (_caso, error, esperado) => {
      const get = jest.fn().mockReturnValue(throwError(() => error));

      const r = await crear(get).obtener(estacionId());

      expect(!r.ok && r.error).toBeInstanceOf(esperado);
    });
  });

  describe('disponibilidad', () => {
    it('pide GET /estaciones/:id/disponibilidad y se queda con bicis y libres', async () => {
      const get = jest
        .fn()
        .mockReturnValue(
          of({ data: { bicis: 3, libres: 17, estado: 'ABIERTA' } }),
        );

      const r = await crear(get).disponibilidad(estacionId());

      expect(get).toHaveBeenCalledWith(
        `${URL_ESTACIONES}/${ID}/disponibilidad`,
        CON_GESTOR,
      );
      expect(r.ok && r.value).toEqual({ bicis: 3, libres: 17 });
    });

    it.each([
      [
        'un 404 es que aún no está calculada',
        errorHttp(404),
        DisponibilidadNoCalculadaError,
      ],
      [
        'otro fallo es que no está disponible',
        new AxiosError('timeout of 5000ms exceeded'),
        PasarelaNoDisponibleError,
      ],
    ])('%s', async (_caso, error, esperado) => {
      const get = jest.fn().mockReturnValue(throwError(() => error));

      const r = await crear(get).disponibilidad(estacionId());

      expect(!r.ok && r.error).toBeInstanceOf(esperado);
    });
  });
});

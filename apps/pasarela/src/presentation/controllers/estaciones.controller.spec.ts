import {
  BadRequestException,
  ConflictException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  CODIGO_DISPONIBILIDAD_NO_CALCULADA,
  CODIGO_ESTACION_NO_ENCONTRADA,
  CODIGO_LIMITE_PLAN,
} from '@app/messaging-contracts';
import { AltaEstacionDto } from '../../application/dto/alta-estacion.dto';
import { EstacionIdParamDto } from '../../application/dto/estacion-id.param.dto';
import { GestorQueryDto } from '../../application/dto/gestor.query.dto';
import { EstacionesController } from './estaciones.controller';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

describe('EstacionesController (pasarela)', () => {
  const crear = (puerto: {
    salud?: jest.Mock;
    alta?: jest.Mock;
    listar?: jest.Mock;
    obtener?: jest.Mock;
    disponibilidad?: jest.Mock;
    listarBicicletas?: jest.Mock;
  }) =>
    new EstacionesController({
      salud: puerto.salud ?? jest.fn(),
      alta: puerto.alta ?? jest.fn(),
      listar: puerto.listar ?? jest.fn(),
      obtener: puerto.obtener ?? jest.fn(),
      disponibilidad: puerto.disponibilidad ?? jest.fn(),
      altaBicicleta: jest.fn(),
      listarBicicletas: puerto.listarBicicletas ?? jest.fn(),
      obtenerBicicleta: jest.fn(),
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

    it('límite del plan devuelve 409', async () => {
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
    ])('error de dominio %s devuelve 400', async (codigo) => {
      const alta = jest.fn().mockResolvedValue({
        ok: false,
        error: { codigo, mensaje: 'dato inválido' },
      });
      await expect(crear({ alta }).alta(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('estaciones no responde devuelve 503', async () => {
      const alta = jest.fn().mockRejectedValue(new Error('timeout'));
      await expect(crear({ alta }).alta(dto)).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });
  });

  describe('GET /estaciones', () => {
    const query = Object.assign(new GestorQueryDto(), { gestorId: GESTOR });

    it('devuelve las estaciones y pasa el gestor al puerto', async () => {
      const estaciones = [{ id: ESTACION, gestorId: GESTOR }];
      const listar = jest.fn().mockResolvedValue({ ok: true, estaciones });

      await expect(crear({ listar }).listar(query)).resolves.toEqual(
        estaciones,
      );
      expect(listar).toHaveBeenCalledWith({ gestorId: GESTOR });
    });

    it('estaciones no responde devuelve 503', async () => {
      const listar = jest.fn().mockRejectedValue(new Error('timeout'));
      await expect(crear({ listar }).listar(query)).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });
  });

  describe('GET /estaciones/:id', () => {
    const params = Object.assign(new EstacionIdParamDto(), { id: ESTACION });
    const query = Object.assign(new GestorQueryDto(), { gestorId: GESTOR });

    it('devuelve la estación y pasa gestor e id al puerto', async () => {
      const estacion = { id: ESTACION, gestorId: GESTOR };
      const obtener = jest.fn().mockResolvedValue({ ok: true, estacion });

      await expect(crear({ obtener }).obtener(params, query)).resolves.toEqual(
        estacion,
      );
      expect(obtener).toHaveBeenCalledWith({ gestorId: GESTOR, id: ESTACION });
    });

    it('no encontrada (o de otro gestor) devuelve 404', async () => {
      const obtener = jest.fn().mockResolvedValue({
        ok: false,
        error: { codigo: CODIGO_ESTACION_NO_ENCONTRADA, mensaje: 'no existe' },
      });
      await expect(
        crear({ obtener }).obtener(params, query),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('id inválido según estaciones devuelve 400', async () => {
      const obtener = jest.fn().mockResolvedValue({
        ok: false,
        error: { codigo: 'ESTACION_ID_INVALIDO', mensaje: 'id' },
      });
      await expect(
        crear({ obtener }).obtener(params, query),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('estaciones no responde devuelve 503', async () => {
      const obtener = jest.fn().mockRejectedValue(new Error('timeout'));
      await expect(
        crear({ obtener }).obtener(params, query),
      ).rejects.toBeInstanceOf(ServiceUnavailableException);
    });
  });

  describe('GET /estaciones/:id/disponibilidad', () => {
    const params = Object.assign(new EstacionIdParamDto(), { id: ESTACION });
    const query = Object.assign(new GestorQueryDto(), { gestorId: GESTOR });

    it('devuelve la disponibilidad y pasa gestor e id al puerto', async () => {
      const disp = { bicis: 0, libres: 20, estado: 'ABIERTA' };
      const disponibilidad = jest
        .fn()
        .mockResolvedValue({ ok: true, disponibilidad: disp });

      await expect(
        crear({ disponibilidad }).disponibilidad(params, query),
      ).resolves.toEqual(disp);
      expect(disponibilidad).toHaveBeenCalledWith({
        gestorId: GESTOR,
        id: ESTACION,
      });
    });

    it.each([
      CODIGO_ESTACION_NO_ENCONTRADA,
      CODIGO_DISPONIBILIDAD_NO_CALCULADA,
    ])('%s → 404', async (codigo) => {
      const disponibilidad = jest.fn().mockResolvedValue({
        ok: false,
        error: { codigo, mensaje: 'no disponible' },
      });
      await expect(
        crear({ disponibilidad }).disponibilidad(params, query),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('estaciones no responde devuelve 503', async () => {
      const disponibilidad = jest.fn().mockRejectedValue(new Error('timeout'));
      await expect(
        crear({ disponibilidad }).disponibilidad(params, query),
      ).rejects.toBeInstanceOf(ServiceUnavailableException);
    });
  });

  describe('GET /estaciones/:id/bicicletas', () => {
    const params = Object.assign(new EstacionIdParamDto(), { id: ESTACION });
    const query = Object.assign(new GestorQueryDto(), { gestorId: GESTOR });

    it('devuelve las bicicletas y pasa gestor y estación al puerto', async () => {
      const bicicletas = [{ id: 'id-1', codigo: 'MU-001' }];
      const listarBicicletas = jest
        .fn()
        .mockResolvedValue({ ok: true, bicicletas });

      await expect(
        crear({ listarBicicletas }).bicicletas(params, query),
      ).resolves.toEqual(bicicletas);
      expect(listarBicicletas).toHaveBeenCalledWith({
        gestorId: GESTOR,
        estacionId: ESTACION,
      });
    });

    it('estación no encontrada devuelve 404', async () => {
      const listarBicicletas = jest.fn().mockResolvedValue({
        ok: false,
        error: { codigo: CODIGO_ESTACION_NO_ENCONTRADA, mensaje: 'no existe' },
      });
      await expect(
        crear({ listarBicicletas }).bicicletas(params, query),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});

import type { ClientKafkaProxy } from '@nestjs/microservices';
import { of, NEVER } from 'rxjs';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import { EstacionesKafkaAdapter } from './estaciones.kafka.adapter';
import type { DarDeAltaEstacionComando } from '@app/messaging-contracts';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';

describe('EstacionesKafkaAdapter', () => {
  describe('onModuleInit', () => {
    it('se suscribe a las respuestas de cada patrón y conecta', async () => {
      const subscribeToResponseOf = jest.fn();
      const connect = jest.fn().mockResolvedValue(undefined);
      const adapter = new EstacionesKafkaAdapter({
        subscribeToResponseOf,
        connect,
      } as unknown as ClientKafkaProxy);

      await adapter.onModuleInit();

      Object.values(ESTACIONES_PATTERNS).forEach((patron) =>
        expect(subscribeToResponseOf).toHaveBeenCalledWith(patron),
      );
      expect(connect).toHaveBeenCalled();
    });
  });

  describe('salud', () => {
    it('envía el patrón de salud por el canal y devuelve la respuesta', async () => {
      const respuesta = { status: 'UP' as const, servicio: 'estaciones' };
      const send = jest.fn().mockReturnValue(of(respuesta));
      const adapter = new EstacionesKafkaAdapter({
        send,
      } as unknown as ClientKafkaProxy);

      await expect(adapter.salud()).resolves.toEqual(respuesta);
      expect(send).toHaveBeenCalledWith(ESTACIONES_PATTERNS.HEALTH, {});
    });
  });

  describe('alta', () => {
    const peticion: DarDeAltaEstacionComando = {
      gestorId: GESTOR,
      plan: 'BASICO',
      nombre: 'Plaza Circular',
      capacidad: 20,
      lat: 37.99,
      lon: -1.13,
    };

    afterEach(() => jest.useRealTimers());

    it('envía el patrón de alta con la petición y devuelve la respuesta', async () => {
      const respuesta = { ok: true, estacion: { id: 'id-1', ...peticion } };
      const send = jest.fn().mockReturnValue(of(respuesta));
      const adapter = new EstacionesKafkaAdapter({
        send,
      } as unknown as ClientKafkaProxy);

      await expect(adapter.alta(peticion)).resolves.toEqual(respuesta);
      expect(send).toHaveBeenCalledWith(ESTACIONES_PATTERNS.ALTA, peticion);
    });

    it('falla a los 3 s si estaciones no contesta', async () => {
      jest.useFakeTimers();
      const send = jest.fn().mockReturnValue(NEVER);
      const promesa = new EstacionesKafkaAdapter({
        send,
      } as unknown as ClientKafkaProxy).alta(peticion);
      jest.advanceTimersByTime(3000);

      await expect(promesa).rejects.toThrow();
    });
  });

  describe('consultas', () => {
    const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

    it('listar envía el patrón de listado con la consulta', async () => {
      const respuesta = { ok: true, estaciones: [] };
      const send = jest.fn().mockReturnValue(of(respuesta));
      const adapter = new EstacionesKafkaAdapter({
        send,
      } as unknown as ClientKafkaProxy);

      await expect(adapter.listar({ gestorId: GESTOR })).resolves.toEqual(
        respuesta,
      );
      expect(send).toHaveBeenCalledWith(ESTACIONES_PATTERNS.LISTAR, {
        gestorId: GESTOR,
      });
    });

    it('obtener envía el patrón de detalle con gestor e id', async () => {
      const consulta = { gestorId: GESTOR, id: ESTACION };
      const respuesta = { ok: true, estacion: { id: ESTACION } };
      const send = jest.fn().mockReturnValue(of(respuesta));
      const adapter = new EstacionesKafkaAdapter({
        send,
      } as unknown as ClientKafkaProxy);

      await expect(adapter.obtener(consulta)).resolves.toEqual(respuesta);
      expect(send).toHaveBeenCalledWith(ESTACIONES_PATTERNS.OBTENER, consulta);
    });

    it('disponibilidad envía el patrón de disponibilidad con gestor e id', async () => {
      const consulta = { gestorId: GESTOR, id: ESTACION };
      const respuesta = {
        ok: true,
        disponibilidad: { bicis: 0, libres: 20, estado: 'ABIERTA' },
      };
      const send = jest.fn().mockReturnValue(of(respuesta));
      const adapter = new EstacionesKafkaAdapter({
        send,
      } as unknown as ClientKafkaProxy);

      await expect(adapter.disponibilidad(consulta)).resolves.toEqual(
        respuesta,
      );
      expect(send).toHaveBeenCalledWith(
        ESTACIONES_PATTERNS.DISPONIBILIDAD,
        consulta,
      );
    });
  });

  describe('bicicletas', () => {
    const consulta = { gestorId: GESTOR, id: 'id-1' };
    const listado = { gestorId: GESTOR, estacionId: 'id-2' };
    const comando = {
      gestorId: GESTOR,
      plan: 'BASICO' as const,
      codigo: 'MU-001',
      modelo: 'Urbana 3',
      estacionId: 'id-2',
    };

    it('cada operación envía su patrón con los datos y devuelve la respuesta', async () => {
      const respuesta = { ok: true };
      const send = jest.fn().mockReturnValue(of(respuesta));
      const adapter = new EstacionesKafkaAdapter({
        send,
      } as unknown as ClientKafkaProxy);

      expect(await adapter.altaBicicleta(comando)).toBe(respuesta);
      expect(await adapter.listarBicicletas(listado)).toBe(respuesta);
      expect(await adapter.obtenerBicicleta(consulta)).toBe(respuesta);

      expect(send.mock.calls).toEqual([
        [ESTACIONES_PATTERNS.ALTA_BICICLETA, comando],
        [ESTACIONES_PATTERNS.LISTAR_BICICLETAS, listado],
        [ESTACIONES_PATTERNS.OBTENER_BICICLETA, consulta],
      ]);
    });
  });
});

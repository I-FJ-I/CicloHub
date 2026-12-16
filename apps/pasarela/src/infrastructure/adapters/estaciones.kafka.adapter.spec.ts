import type { ClientKafkaProxy } from '@nestjs/microservices';
import { of, NEVER } from 'rxjs';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import { EstacionesKafkaAdapter } from './estaciones.kafka.adapter';
import type { AltaEstacionPeticion } from '@app/messaging-contracts';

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

      expect(subscribeToResponseOf).toHaveBeenCalledWith(
        ESTACIONES_PATTERNS.HEALTH,
      );
      expect(subscribeToResponseOf).toHaveBeenCalledWith(
        ESTACIONES_PATTERNS.ALTA,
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
    const peticion: AltaEstacionPeticion = {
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
});

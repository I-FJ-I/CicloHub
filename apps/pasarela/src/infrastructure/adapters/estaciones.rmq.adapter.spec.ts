import { ClientProxy } from '@nestjs/microservices';
import { of } from 'rxjs';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import { EstacionesRmqAdapter } from './estaciones.rmq.adapter';

describe('EstacionesRmqAdapter', () => {
  it('envía el patrón de salud por el canal y devuelve la respuesta', async () => {
    const respuesta = { status: 'UP' as const, servicio: 'estaciones' };
    const send = jest.fn().mockReturnValue(of(respuesta));
    const adapter = new EstacionesRmqAdapter({
      send,
    } as unknown as ClientProxy);

    await expect(adapter.salud()).resolves.toEqual(respuesta);
    expect(send).toHaveBeenCalledWith(ESTACIONES_PATTERNS.HEALTH, {});
  });
});

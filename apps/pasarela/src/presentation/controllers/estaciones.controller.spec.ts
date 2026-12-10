import { ServiceUnavailableException } from '@nestjs/common';
import { EstacionesController } from './estaciones.controller';

describe('EstacionesController (pasarela)', () => {
  const crear = (salud: jest.Mock) => new EstacionesController({ salud });

  it('devuelve el estado que informa el puerto', async () => {
    const estado = { status: 'UP' as const, servicio: 'estaciones' };
    await expect(
      crear(jest.fn().mockResolvedValue(estado)).health(),
    ).resolves.toEqual(estado);
  });

  it('responde 503 si el puerto falla', async () => {
    await expect(
      crear(jest.fn().mockRejectedValue(new Error('timeout'))).health(),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});

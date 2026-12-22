import { Logger } from '@nestjs/common';
import { createClient } from 'redis';
import { crearClienteRedis, REDIS, redisProvider } from './redis.provider';

jest.mock('redis', () => ({ createClient: jest.fn() }));

describe('redis.provider', () => {
  const on = jest.fn();
  const connect = jest.fn().mockResolvedValue(undefined);
  const cliente = { on, connect };

  beforeEach(() => {
    jest.clearAllMocks();
    (createClient as jest.Mock).mockReturnValue(cliente);
  });

  it('crearClienteRedis crea el cliente con la URL, escucha los errores y conecta', async () => {
    const r = await crearClienteRedis('redis://redis:6379');

    expect(createClient).toHaveBeenCalledWith({ url: 'redis://redis:6379' });
    expect(on).toHaveBeenCalledWith('error', expect.any(Function));
    expect(connect).toHaveBeenCalled();
    expect(r).toBe(cliente);
  });

  it('el manejador de errores no relanza (un fallo de red no tumba el proceso)', async () => {
    const log = jest.spyOn(Logger, 'error').mockImplementation(() => {});
    await crearClienteRedis('redis://redis:6379');
    const [, manejador] = on.mock.calls[0] as [string, (e: Error) => void];

    expect(() => manejador(new Error('ECONNREFUSED'))).not.toThrow();
    expect(log).toHaveBeenCalled();
  });

  describe('redisProvider', () => {
    const original = process.env.REDIS_URL;
    afterEach(() => {
      process.env.REDIS_URL = original;
    });

    it('se registra con el token REDIS y usa REDIS_URL', async () => {
      process.env.REDIS_URL = 'redis://otra:6380';

      await redisProvider.useFactory();

      expect(redisProvider.provide).toBe(REDIS);
      expect(createClient).toHaveBeenCalledWith({ url: 'redis://otra:6380' });
    });

    it('sin REDIS_URL usa localhost:6379', async () => {
      delete process.env.REDIS_URL;

      await redisProvider.useFactory();

      expect(createClient).toHaveBeenCalledWith({
        url: 'redis://localhost:6379',
      });
    });
  });
});

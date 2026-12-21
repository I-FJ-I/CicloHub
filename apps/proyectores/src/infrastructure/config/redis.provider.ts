import { Logger, type FactoryProvider } from '@nestjs/common';
import { createClient, type RedisClientType } from 'redis';

export const REDIS = 'REDIS';
export type ClienteRedis = RedisClientType;

// node-redis no conecta solo: hay que llamar a connect().
// Sin el manejador de 'error', un fallo de red tumba el proceso.
export const crearClienteRedis = async (url: string): Promise<ClienteRedis> => {
  const cliente = createClient({ url });
  cliente.on('error', (error) => Logger.error(error, 'Redis'));
  await cliente.connect();
  return cliente;
};

export const redisProvider: FactoryProvider<Promise<ClienteRedis>> = {
  provide: REDIS,
  useFactory: () =>
    crearClienteRedis(process.env.REDIS_URL ?? 'redis://localhost:6379'),
};

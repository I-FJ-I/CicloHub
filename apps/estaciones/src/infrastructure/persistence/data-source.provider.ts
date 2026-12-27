import { Logger, type FactoryProvider } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { DATA_SOURCE } from '../config/tokens';
import { BicicletaEntity } from './bicicleta.entity';
import { EstacionEntity } from './estacion.entity';

export interface OpcionesConexion {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
}

// Las credenciales se definen solo en POSTGRES_USER / POSTGRES_PASSWORD /
// POSTGRES_DB, sin valor por defecto.El host y el puerto no son secretos.
export const validarEntorno = (
  env: NodeJS.ProcessEnv = process.env,
): OpcionesConexion => {
  const {
    POSTGRES_USER: username,
    POSTGRES_PASSWORD: password,
    POSTGRES_DB: database,
  } = env;
  if (!username || !password || !database) {
    const faltan = ['POSTGRES_USER', 'POSTGRES_PASSWORD', 'POSTGRES_DB'].filter(
      (nombre) => !env[nombre],
    );
    throw new Error(
      `Faltan variables de entorno: ${faltan.join(', ')} (copia .env.example a .env)`,
    );
  }
  return {
    host: env.POSTGRES_HOST ?? 'localhost',
    port: Number(env.POSTGRES_PORT ?? 5432),
    username,
    password,
    database,
  };
};

// Las tablas son por gestor (esquema g_<uuid>), TypeORM no puede crearlas,
// se usa synchronize: false entonces.
export const crearDataSource = async (
  opciones: OpcionesConexion,
): Promise<DataSource> => {
  const dataSource = new DataSource({
    type: 'postgres',
    ...opciones,
    entities: [EstacionEntity, BicicletaEntity],
    synchronize: false,
  });
  Logger.log('Conectando con PostgreSQL', 'DataSource');
  return dataSource.initialize();
};

export const dataSourceProvider: FactoryProvider<Promise<DataSource>> = {
  provide: DATA_SOURCE,
  useFactory: () => crearDataSource(validarEntorno()),
};

import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  crearDataSource,
  dataSourceProvider,
  validarEntorno,
} from './data-source.provider';
import { BicicletaEntity } from './bicicleta.entity';
import { EstacionEntity } from './estacion.entity';

// Solo se mockea el DataSource.
jest.mock('typeorm', () => ({
  ...jest.requireActual<typeof import('typeorm')>('typeorm'),
  DataSource: jest.fn(),
}));

const dataSourceInicializado = { inicializado: true };
const initialize = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Logger, 'log').mockImplementation(() => {});
  initialize.mockResolvedValue(dataSourceInicializado);
  (DataSource as unknown as jest.Mock).mockImplementation(() => ({
    initialize,
  }));
});

describe('validarEntorno', () => {
  it('compone la conexión con host y puerto por defecto', () => {
    const r = validarEntorno({
      POSTGRES_USER: 'u',
      POSTGRES_PASSWORD: 'p',
      POSTGRES_DB: 'bd',
    });

    expect(r).toEqual({
      host: 'localhost',
      port: 5432,
      username: 'u',
      password: 'p',
      database: 'bd',
    });
  });

  it('respeta POSTGRES_HOST y POSTGRES_PORT', () => {
    const r = validarEntorno({
      POSTGRES_USER: 'u',
      POSTGRES_PASSWORD: 'p',
      POSTGRES_DB: 'bd',
      POSTGRES_HOST: 'postgres',
      POSTGRES_PORT: '5433',
    });

    expect(r).toMatchObject({ host: 'postgres', port: 5433 });
  });

  it('sin credenciales falla y nombra las que faltan', () => {
    expect(() => validarEntorno({ POSTGRES_USER: 'u' })).toThrow(
      'POSTGRES_PASSWORD, POSTGRES_DB',
    );
  });
});

describe('crearDataSource', () => {
  it('configura PostgreSQL sin synchronize y con las entidades', async () => {
    const opciones = {
      host: 'host',
      port: 5432,
      username: 'u',
      password: 'p',
      database: 'bd',
    };

    const r = await crearDataSource(opciones);

    expect(DataSource).toHaveBeenCalledWith({
      type: 'postgres',
      ...opciones,
      entities: [EstacionEntity, BicicletaEntity],
      synchronize: false,
    });
    expect(initialize).toHaveBeenCalledTimes(1);
    expect(r).toBe(dataSourceInicializado);
  });
});

describe('dataSourceProvider', () => {
  it('lee las variables del entorno', async () => {
    const original = process.env;
    process.env = {
      POSTGRES_USER: 'x',
      POSTGRES_PASSWORD: 'y',
      POSTGRES_DB: 'otra',
    };
    try {
      await (dataSourceProvider.useFactory as () => Promise<unknown>)();

      expect(DataSource).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'localhost',
          username: 'x',
          password: 'y',
          database: 'otra',
        }),
      );
    } finally {
      process.env = original;
    }
  });
});

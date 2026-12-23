import { DataSource } from 'typeorm';
import { Estacion } from '../../domain/aggregates/estacion';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EstacionEntity } from './estacion.entity';
import { EstacionMapper } from './estacion.mapper';
import { EstacionPgRepository } from './estacion.pg.repository';

const MURCIA = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESQUEMA_MURCIA = '"g_3f1c2a4b5d6e4f708a9b0c1d2e3f4a5b"';

const gestor = (): GestorId => {
  const r = GestorId.crear(MURCIA);
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

const estacion = (): Estacion => {
  const r = Estacion.crear({
    gestorId: MURCIA,
    nombre: 'Plaza Circular',
    capacidad: 20,
    lat: 37.99,
    lon: -1.13,
  });
  if (!r.ok) throw new Error('estación de prueba inválida');
  return r.value;
};

// QueryRunner falso: anota el SQL y las transacciones, sin base de datos
class RunnerFalso {
  sql: string[] = [];
  isTransactionActive = false;
  commits = 0;
  rollbacks = 0;
  liberado = 0;
  fallaSiContiene?: string;

  manager = {
    save: jest.fn().mockResolvedValue(undefined),
    count: jest.fn().mockResolvedValue(3),
    find: jest.fn().mockResolvedValue([]),
    findOneBy: jest.fn().mockResolvedValue(null),
  };

  connect = jest.fn().mockResolvedValue(undefined);

  startTransaction = jest.fn().mockImplementation(() => {
    this.isTransactionActive = true;
    return Promise.resolve();
  });

  commitTransaction = jest.fn().mockImplementation(() => {
    this.isTransactionActive = false;
    this.commits += 1;
    return Promise.resolve();
  });

  rollbackTransaction = jest.fn().mockImplementation(() => {
    this.isTransactionActive = false;
    this.rollbacks += 1;
    return Promise.resolve();
  });

  release = jest.fn().mockImplementation(() => {
    this.liberado += 1;
    return Promise.resolve();
  });

  query = jest.fn().mockImplementation((sql: string) => {
    this.sql.push(sql);
    if (this.fallaSiContiene && sql.includes(this.fallaSiContiene)) {
      return Promise.reject(new Error('fallo simulado'));
    }
    return Promise.resolve([]);
  });
}

describe('EstacionPgRepository (sin base de datos)', () => {
  let runners: RunnerFalso[];
  let proximo: RunnerFalso | undefined;
  let repositorio: EstacionPgRepository;

  const ddl = (): RunnerFalso[] =>
    runners.filter((r) => r.sql.some((s) => s.includes('CREATE SCHEMA')));

  beforeEach(() => {
    runners = [];
    proximo = undefined;
    const dataSource = {
      createQueryRunner: () => {
        const runner = proximo ?? new RunnerFalso();
        proximo = undefined;
        runners.push(runner);
        return runner;
      },
    } as unknown as DataSource;
    repositorio = new EstacionPgRepository(dataSource);
  });

  describe('ejecución en el esquema del gestor', () => {
    it('primera operación de un gestor: crea esquema, tabla e índice GiST bajo lock', async () => {
      await repositorio.contarPorGestor(gestor());

      const sql = runners[0].sql.join('\n');
      expect(sql).toContain('pg_advisory_xact_lock');
      expect(sql).toContain('CREATE EXTENSION IF NOT EXISTS postgis');
      expect(sql).toContain(`CREATE SCHEMA IF NOT EXISTS ${ESQUEMA_MURCIA}`);
      expect(sql).toContain(
        `CREATE TABLE IF NOT EXISTS ${ESQUEMA_MURCIA}.estaciones`,
      );
      expect(sql).toContain('geography(Point, 4326)');
      expect(sql).toContain('USING GIST (ubicacion)');
      expect(runners[0].commits).toBe(1);
    });

    it('cada operación fija SET LOCAL search_path al esquema del gestor, dentro de la transacción', async () => {
      await repositorio.contarPorGestor(gestor());

      const operacion = runners[1];
      expect(operacion.sql).toEqual([
        `SET LOCAL search_path TO ${ESQUEMA_MURCIA}, public`,
      ]);
      expect(operacion.commits).toBe(1);
      expect(operacion.liberado).toBe(1);
    });

    it('la segunda operación del mismo gestor no repite el DDL', async () => {
      await repositorio.contarPorGestor(gestor());
      await repositorio.contarPorGestor(gestor());

      expect(ddl()).toHaveLength(1);
    });

    it('dos operaciones simultáneas de un gestor nuevo comparten un solo DDL', async () => {
      await Promise.all([
        repositorio.contarPorGestor(gestor()),
        repositorio.listarPorGestor(gestor()),
        repositorio.guardar(estacion()),
      ]);

      expect(ddl()).toHaveLength(1);
    });

    it('si el DDL falla: revierte, libera la conexión y lo reintenta la vez siguiente', async () => {
      const fallido = new RunnerFalso();
      fallido.fallaSiContiene = 'CREATE SCHEMA';
      proximo = fallido;

      await expect(repositorio.contarPorGestor(gestor())).rejects.toThrow(
        'fallo simulado',
      );
      expect(fallido.rollbacks).toBe(1);
      expect(fallido.liberado).toBe(1);

      await expect(repositorio.contarPorGestor(gestor())).resolves.toBe(3);
      expect(ddl()).toHaveLength(2);
    });

    it('si la operación falla: revierte, libera la conexión y relanza el error', async () => {
      await repositorio.contarPorGestor(gestor()); // prepara el esquema
      const fallida = new RunnerFalso();
      fallida.manager.count.mockRejectedValue(
        new Error('fallo de la consulta'),
      );
      proximo = fallida;

      await expect(repositorio.contarPorGestor(gestor())).rejects.toThrow(
        'fallo de la consulta',
      );

      expect(fallida.rollbacks).toBe(1);
      expect(fallida.commits).toBe(0);
      expect(fallida.liberado).toBe(1);
    });
  });

  describe('guardar', () => {
    it('convierte el agregado con el mapper y lo guarda', async () => {
      const e = estacion();

      await repositorio.guardar(e);

      expect(runners[1].manager.save).toHaveBeenCalledWith(
        EstacionEntity,
        EstacionMapper.toPersistence(e),
      );
    });
  });

  describe('contarPorGestor', () => {
    it('devuelve lo que cuenta la tabla del esquema', async () => {
      await expect(repositorio.contarPorGestor(gestor())).resolves.toBe(3);
    });
  });

  describe('listarPorGestor', () => {
    it('reconstruye los agregados con el gestor', async () => {
      const original = estacion();
      await repositorio.contarPorGestor(gestor());
      const runner = new RunnerFalso();
      runner.manager.find.mockResolvedValue([
        EstacionMapper.toPersistence(original),
      ]);
      proximo = runner;

      const lista = await repositorio.listarPorGestor(gestor());

      expect(lista).toHaveLength(1);
      expect(lista[0].id.id).toBe(original.id.id);
      expect(lista[0].gestorId.valor).toBe(MURCIA);
    });
  });

  describe('buscarPorId', () => {
    it('devuelve null si no hay fila en el esquema del gestor', async () => {
      const id = EstacionId.crear('0b6f3a3e-6b8e-4f8b-9d1a-2f3c4d5e6f70');
      if (!id.ok) throw new Error('id de prueba inválido');

      await expect(
        repositorio.buscarPorId(gestor(), id.value),
      ).resolves.toBeNull();
    });
  });
});

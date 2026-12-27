import type { DataSource } from 'typeorm';
import { Bicicleta } from '../../domain/aggregates/bicicleta';
import { BicicletaId } from '../../domain/value-objects/bicicleta-id';
import { BicicletaEntity } from './bicicleta.entity';
import { BicicletaMapper } from './bicicleta.mapper';
import { BicicletaPgRepository } from './bicicleta.pg.repository';
import { EsquemaGestor } from './esquema-gestor';

const bicicleta = (): Bicicleta => {
  const r = Bicicleta.crear({
    gestorId: '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b',
    codigo: 'MU-001',
    modelo: 'Urbana 3',
    estacionId: '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d',
  });
  if (!r.ok) throw new Error('bicicleta de prueba inválida');
  return r.value;
};

const idDe = (b: Bicicleta): BicicletaId => {
  const r = BicicletaId.crear(b.id.id);
  if (!r.ok) throw new Error('id de prueba inválido');
  return r.value;
};

// Sin base de datos: comprueba las consultas y su orden. Que los bloqueos
// funcionan de verdad se prueba en bicicleta.pg.repository.int-spec.ts.
describe('BicicletaPgRepository (sin base de datos)', () => {
  const manager = {
    query: jest.fn(),
    existsBy: jest.fn(),
    count: jest.fn(),
    countBy: jest.fn(),
    insert: jest.fn(),
    find: jest.fn(),
    findOneBy: jest.fn(),
  };
  let limites: { maximo: number | null }[];
  let estaciones: { capacidad: number }[];
  let repositorio: BicicletaPgRepository;

  beforeEach(() => {
    jest.resetAllMocks();
    limites = [{ maximo: 100 }];
    estaciones = [{ capacidad: 20 }];
    manager.query.mockImplementation((sql: string) =>
      Promise.resolve(sql.includes('limites_plan') ? limites : estaciones),
    );
    manager.existsBy.mockResolvedValue(false);
    manager.count.mockResolvedValue(3);
    manager.countBy.mockResolvedValue(2);
    const runner = {
      manager,
      isTransactionActive: false,
      connect: jest.fn(),
      startTransaction: jest.fn(),
      commitTransaction: jest.fn(),
      release: jest.fn(),
      query: jest.fn(),
    };
    repositorio = new BicicletaPgRepository(
      new EsquemaGestor({
        createQueryRunner: () => runner,
      } as unknown as DataSource),
    );
  });

  describe('registrarAlta', () => {
    it('bloquea el límite y la estación antes de contar, y después guarda', async () => {
      const b = bicicleta();

      const r = await repositorio.registrarAlta(b, 'BASICO');

      expect(r.ok).toBe(true);
      expect(manager.query.mock.calls).toEqual([
        [
          'SELECT maximo FROM limites_plan WHERE recurso = $1 FOR UPDATE',
          ['bicicletas'],
        ],
        [
          'SELECT capacidad FROM estaciones WHERE id = $1 FOR UPDATE',
          [b.estacionId.valor],
        ],
      ]);
      const ultimoBloqueo = manager.query.mock.invocationCallOrder[1];
      [manager.existsBy, manager.count, manager.countBy].forEach((lectura) =>
        expect(lectura.mock.invocationCallOrder[0]).toBeGreaterThan(
          ultimoBloqueo,
        ),
      );
      expect(manager.insert).toHaveBeenCalledWith(
        BicicletaEntity,
        BicicletaMapper.toPersistence(b),
      );
    });

    it.each<[string, () => void]>([
      ['ESTACION_NO_ENCONTRADA', () => estaciones.splice(0)],
      [
        'CODIGO_BICICLETA_REPETIDO',
        () => manager.existsBy.mockResolvedValue(true),
      ],
      [
        'LIMITE_BICICLETAS_ALCANZADO',
        () => limites.splice(0, 1, { maximo: 3 }),
      ],
      ['ESTACION_SIN_HUECOS', () => manager.countBy.mockResolvedValue(20)],
    ])('%s: devuelve el error y no guarda', async (codigo, preparar) => {
      preparar();

      const r = await repositorio.registrarAlta(bicicleta(), 'BASICO');

      expect(!r.ok && r.error.codigo).toBe(codigo);
      expect(manager.insert).not.toHaveBeenCalled();
    });
  });

  it('listarPorEstacion filtra por estación y ordena por código', async () => {
    const b = bicicleta();
    manager.find.mockResolvedValue([BicicletaMapper.toPersistence(b)]);

    const lista = await repositorio.listarPorEstacion(b.gestorId, b.estacionId);

    expect(lista.map((x) => x.id.id)).toEqual([b.id.id]);
    expect(manager.find).toHaveBeenCalledWith(BicicletaEntity, {
      where: { estacionId: b.estacionId.valor },
      order: { codigo: 'ASC' },
    });
  });

  describe('buscarPorId', () => {
    it('devuelve la bicicleta', async () => {
      const b = bicicleta();
      manager.findOneBy.mockResolvedValue(BicicletaMapper.toPersistence(b));

      const r = await repositorio.buscarPorId(b.gestorId, idDe(b));

      expect(r?.id.id).toBe(b.id.id);
    });

    it('devuelve null si no hay fila en el esquema del gestor', async () => {
      const b = bicicleta();
      manager.findOneBy.mockResolvedValue(null);

      expect(await repositorio.buscarPorId(b.gestorId, idDe(b))).toBeNull();
    });
  });
});

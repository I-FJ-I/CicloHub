import { randomUUID } from 'node:crypto';
import { DataSource } from 'typeorm';
import { Estacion } from '../../domain/aggregates/estacion';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { crearDataSource, validarEntorno } from './data-source.provider';
import { EstacionPgRepository } from './estacion.pg.repository';
import { nombreEsquema } from './nombre-esquema';
import { existsSync, readFileSync } from 'node:fs';
import { parseEnv } from 'node:util';

if (existsSync('.env')) {
  process.env = { ...parseEnv(readFileSync('.env', 'utf8')), ...process.env };
}
const OPCIONES = validarEntorno();

// Un gestor distinto en cada ejecución: no choca con datos de otras pasadas
const gestorNuevo = (): GestorId => {
  const r = GestorId.crear(randomUUID());
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

const estacion = (gestorId: GestorId, nombre = 'Plaza Circular'): Estacion => {
  const r = Estacion.crear({
    gestorId: gestorId.valor,
    nombre,
    capacidad: 20,
    lat: 37.99,
    lon: -1.13,
  });
  if (!r.ok) throw new Error('estación de prueba inválida');
  return r.value;
};

const idDe = (e: Estacion): EstacionId => {
  const r = EstacionId.crear(e.id.id);
  if (!r.ok) throw new Error('id de prueba inválido');
  return r.value;
};

describe('EstacionPgRepository (integración)', () => {
  let dataSource: DataSource;
  let repositorio: EstacionPgRepository;
  const gestores: GestorId[] = [];

  const nuevoGestor = (): GestorId => {
    const g = gestorNuevo();
    gestores.push(g);
    return g;
  };

  beforeAll(async () => {
    dataSource = await crearDataSource(OPCIONES);
    repositorio = new EstacionPgRepository(dataSource);
  });

  afterAll(async () => {
    // Borra solo los esquemas que ha creado esta ejecución
    await Promise.all(
      gestores.map((g) =>
        dataSource.query(`DROP SCHEMA IF EXISTS ${nombreEsquema(g)} CASCADE`),
      ),
    );
    await dataSource.destroy();
  });

  describe('guardar y buscarPorId', () => {
    it('guarda y recupera una estación con todos sus valores', async () => {
      const gestor = nuevoGestor();
      const original = estacion(gestor);

      await repositorio.guardar(original);
      const leida = await repositorio.buscarPorId(gestor, idDe(original));

      expect(leida).not.toBeNull();
      expect(leida?.id.id).toBe(original.id.id);
      expect(leida?.nombre.valor).toBe('Plaza Circular');
      expect(leida?.capacidad.valor).toBe(20);
      expect(leida?.coordenadas.lat).toBe(37.99);
      expect(leida?.coordenadas.lon).toBe(-1.13);
      expect(leida?.alta.getTime()).toBe(original.alta.getTime());
    });

    it('sobrevive a un reinicio: otra conexión y otro repositorio ven lo guardado', async () => {
      const gestor = nuevoGestor();
      const original = estacion(gestor);
      await repositorio.guardar(original);

      const otraConexion = await crearDataSource(OPCIONES);
      try {
        const reiniciado = new EstacionPgRepository(otraConexion);

        expect(await reiniciado.contarPorGestor(gestor)).toBe(1);
        expect((await reiniciado.listarPorGestor(gestor))[0].id.id).toBe(
          original.id.id,
        );
      } finally {
        await otraConexion.destroy();
      }
    });
  });

  describe('contarPorGestor y listarPorGestor', () => {
    it('cuenta y lista las estaciones del gestor', async () => {
      const gestor = nuevoGestor();
      expect(await repositorio.contarPorGestor(gestor)).toBe(0);
      expect(await repositorio.listarPorGestor(gestor)).toEqual([]);

      await repositorio.guardar(estacion(gestor, 'Una'));
      await repositorio.guardar(estacion(gestor, 'Dos'));

      expect(await repositorio.contarPorGestor(gestor)).toBe(2);
      const nombres = (await repositorio.listarPorGestor(gestor)).map(
        (e) => e.nombre.valor,
      );
      expect([...nombres].sort()).toEqual(['Dos', 'Una']);
    });
  });

  describe('esquema por gestor', () => {
    it('un gestor no puede leer ni contar las estaciones de otro', async () => {
      const murcia = nuevoGestor();
      const cartagena = nuevoGestor();
      const deMurcia = estacion(murcia, 'Plaza Circular');
      await repositorio.guardar(deMurcia);
      await repositorio.guardar(estacion(cartagena, 'Puerto'));
      await repositorio.guardar(estacion(cartagena, 'Muelle'));

      expect(await repositorio.contarPorGestor(murcia)).toBe(1);
      expect(await repositorio.contarPorGestor(cartagena)).toBe(2);
      expect(
        (await repositorio.listarPorGestor(cartagena))
          .map((e) => e.nombre.valor)
          .sort(),
      ).toEqual(['Muelle', 'Puerto']);
      // El id existe, pero en el esquema de otro gestor
      expect(
        await repositorio.buscarPorId(cartagena, idDe(deMurcia)),
      ).toBeNull();
    });

    it('cada gestor tiene su esquema, con ubicación geography(Point, 4326) y índice GiST', async () => {
      const gestor = nuevoGestor();
      await repositorio.guardar(estacion(gestor));
      const esquema = nombreEsquema(gestor).slice(1, -1);

      const columnas: { type: string; srid: number }[] = await dataSource.query(
        `SELECT type, srid FROM geography_columns
          WHERE f_table_schema = $1 AND f_table_name = 'estaciones'
            AND f_geography_column = 'ubicacion'`,
        [esquema],
      );
      const indices: { indexdef: string }[] = await dataSource.query(
        `SELECT indexdef FROM pg_indexes
          WHERE schemaname = $1 AND tablename = 'estaciones'`,
        [esquema],
      );

      expect(columnas).toEqual([{ type: 'Point', srid: 4326 }]);
      expect(
        indices.some((i) => /USING gist \(ubicacion\)/.test(i.indexdef)),
      ).toBe(true);
    });

    it('altas simultáneas del primer alta de un gestor, desde dos procesos, no fallan', async () => {
      const gestor = nuevoGestor();
      const otraConexion = await crearDataSource(OPCIONES);
      try {
        // Dos repositorios = dos procesos: cada uno ejecuta su propio DDL
        const otro = new EstacionPgRepository(otraConexion);

        await Promise.all([
          repositorio.guardar(estacion(gestor, 'A')),
          otro.guardar(estacion(gestor, 'B')),
          repositorio.guardar(estacion(gestor, 'C')),
          otro.guardar(estacion(gestor, 'D')),
        ]);

        expect(await repositorio.contarPorGestor(gestor)).toBe(4);
      } finally {
        await otraConexion.destroy();
      }
    });
  });
});

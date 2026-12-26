import { Inject, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { Estacion } from '../../domain/aggregates/estacion';
import { Plan, PoliticaPlan } from '../../domain/plan';
import {
  EstacionRepository,
  ResultadoAlta,
} from '../../domain/repositories/estacion.repository';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { DATA_SOURCE } from '../config/tokens';
import { EstacionEntity } from './estacion.entity';
import { EstacionMapper } from './estacion.mapper';
import { nombreEsquema } from './nombre-esquema';

// Fila de limites_plan que limita las estaciones
const MAX_ESTACIONES = 'estaciones';

// Adaptador de PostgreSQL + PostGIS. Cada gestor tiene su esquema g_<uuid> con
// su propia tabla estaciones. Cada operación es una transacción con SET LOCAL
// search_path.
@Injectable()
export class EstacionPgRepository extends EstacionRepository {
  // Esquemas ya preparados por este proceso. Guarda la promesa para que dos
  // operaciones simultáneas del mismo gestor esperen a la misma. Cada gestor
  // tiene hasta dos entradas: sin límite sembrado (lecturas y guardar) y con él
  // (registrarAlta, que es quien conoce el plan).
  private readonly preparados = new Map<string, Promise<void>>();

  constructor(@Inject(DATA_SOURCE) private readonly dataSource: DataSource) {
    super();
  }

  async guardar(estacion: Estacion): Promise<void> {
    await this.enEsquema(estacion.gestorId, (manager) =>
      manager.save(EstacionEntity, EstacionMapper.toPersistence(estacion)),
    );
  }

  // Bloquea la fila de estaciones en limites_plan antes de contar: las altas de
  // un mismo gestor pasan de una en una y cada una cuenta lo que confirmó la
  // anterior.
  // Todo va por la conexión de la transacción (manager): pedir otra al pool
  // con la fila bloqueada podría dejarlo sin conexiones.
  registrarAlta(estacion: Estacion, plan: Plan): Promise<ResultadoAlta> {
    return this.enEsquema<ResultadoAlta>(
      estacion.gestorId,
      async (manager) => {
        const limite = await this.bloquearLimite(manager);
        if (
          limite !== null &&
          (await manager.count(EstacionEntity)) >= limite
        ) {
          return { guardada: false, limite };
        }
        await manager.save(
          EstacionEntity,
          EstacionMapper.toPersistence(estacion),
        );
        return { guardada: true };
      },
      plan,
    );
  }

  contarPorGestor(gestorId: GestorId): Promise<number> {
    return this.enEsquema(gestorId, (manager) => manager.count(EstacionEntity));
  }

  async listarPorGestor(gestorId: GestorId): Promise<Estacion[]> {
    const filas = await this.enEsquema(gestorId, (manager) =>
      manager.find(EstacionEntity, { order: { alta: 'ASC', id: 'ASC' } }),
    );
    return filas.map((fila) => EstacionMapper.fromPersistence(fila, gestorId));
  }

  async buscarPorId(
    gestorId: GestorId,
    id: EstacionId,
  ): Promise<Estacion | null> {
    const fila = await this.enEsquema(gestorId, (manager) =>
      manager.findOneBy(EstacionEntity, { id: id.valor }),
    );
    // Un id de otro gestor no está en este esquema: null, igual que si no existiera
    return fila === null
      ? null
      : EstacionMapper.fromPersistence(fila, gestorId);
  }

  // Lee el máximo de estaciones del gestor (null = sin límite) y deja la fila
  // bloqueada hasta el final de la transacción.
  private async bloquearLimite(manager: EntityManager): Promise<number | null> {
    const filas = await manager.query<{ maximo: number | null }[]>(
      'SELECT maximo FROM limites_plan WHERE recurso = $1 FOR UPDATE',
      [MAX_ESTACIONES],
    );
    if (filas.length === 0) {
      throw new Error('Falta el límite de estaciones en limites_plan');
    }
    return filas[0].maximo;
  }

  // Ejecuta una operación en el esquema concreto del gestor.
  // Espera a que el gestor esté preparado, reserva una conexión y, en una
  // transacción, accede a la tabla estaciones del gestor y ejecuta el trabajo.
  private async enEsquema<T>(
    gestorId: GestorId,
    trabajo: (manager: EntityManager) => Promise<T>,
    plan?: Plan,
  ): Promise<T> {
    await this.prepararEsquema(gestorId, plan);
    const esquema = nombreEsquema(gestorId);
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    try {
      await runner.startTransaction();
      // public para que se vea el tipo geography de PostGIS
      await runner.query(`SET LOCAL search_path TO ${esquema}, public`);
      const resultado = await trabajo(runner.manager);
      await runner.commitTransaction();
      return resultado;
    } catch (error) {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      throw error;
    } finally {
      await runner.release();
    }
  }

  // Comprueba que el esquema del gestor existe. Devuelve una promesa que
  // se resuelve si el esquema y la tabla estaciones del gestor existen.
  // Si ya existe una promesa para ese gestor, devuelve esa misma. En caso
  // contrario, crea el esquema y devuelve la nueva promesa.
  private prepararEsquema(gestorId: GestorId, plan?: Plan): Promise<void> {
    const clave =
      plan === undefined ? gestorId.valor : `${gestorId.valor}:limite`;
    const existente = this.preparados.get(clave);
    if (existente) {
      return existente;
    }
    const nueva = this.crearEsquema(gestorId, plan).catch((error: unknown) => {
      // Si falla, la próxima operación lo reintenta
      this.preparados.delete(clave);
      throw error;
    });
    this.preparados.set(clave, nueva);
    return nueva;
  }

  // Para un gestor concreto crea en base de datos lo que aún no tenga:
  // el esquema, la tabla estaciones, un índice para estaciones a partir de
  // la ubicación y la tabla limites_plan. PostGIS debe estar ya instalado en la
  // base de datos.
  private async crearEsquema(gestorId: GestorId, plan?: Plan): Promise<void> {
    const esquema = nombreEsquema(gestorId);
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    try {
      await runner.startTransaction();
      await runner.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        esquema,
      ]); // Se evita que dos llamadas se ejecuten paralelamente.
      await runner.query(`CREATE SCHEMA IF NOT EXISTS ${esquema}`);
      await runner.query(`
        CREATE TABLE IF NOT EXISTS ${esquema}.estaciones (
          id uuid PRIMARY KEY,
          nombre varchar(100) NOT NULL,
          capacidad integer NOT NULL CHECK (capacidad > 0),
          ubicacion geography(Point, 4326) NOT NULL,
          alta timestamptz NOT NULL
        )`);
      await runner.query(
        `CREATE INDEX IF NOT EXISTS estaciones_ubicacion_gist
           ON ${esquema}.estaciones USING GIST (ubicacion)`,
      );
      // Una fila por recurso limitado. maximo NULL = sin límite
      await runner.query(`
        CREATE TABLE IF NOT EXISTS ${esquema}.limites_plan (
          recurso varchar(30) PRIMARY KEY,
          maximo integer
        )`);
      if (plan !== undefined) {
        // Provisional: el límite se siembra una sola vez con el plan de la
        // primera alta. TODO: Sustituir cuando se implementen los eventos
        // suscripciones.gestor.alta y suscripciones.plan.cambiado.
        await runner.query(
          `INSERT INTO ${esquema}.limites_plan (recurso, maximo)
           VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [MAX_ESTACIONES, PoliticaPlan.maximoEstaciones(plan)],
        );
      }
      await runner.commitTransaction();
    } catch (error) {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      throw error;
    } finally {
      await runner.release();
    }
  }
}

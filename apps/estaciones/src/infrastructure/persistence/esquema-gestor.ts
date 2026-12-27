import { Inject, Injectable } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { Plan, PoliticaPlan } from '../../domain/plan';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { DATA_SOURCE } from '../config/tokens';
import { RECURSO_BICICLETAS, RECURSO_ESTACIONES } from './limites-plan';
import { nombreEsquema } from './nombre-esquema';

// Cada gestor tiene su esquema g_<uuid> con sus propias tablas. Los
// repositorios de PostgreSQL trabajan siempre a través de esta clase.
@Injectable()
export class EsquemaGestor {
  // Esquemas ya preparados por este proceso. Guarda la promesa para que dos
  // operaciones simultáneas del mismo gestor esperen a la misma. Cada gestor
  // tiene hasta dos entradas: sin límite sembrado (lecturas y guardar) y con él
  // (las altas, que son quienes conocen el plan).
  private readonly preparados = new Map<string, Promise<void>>();

  constructor(@Inject(DATA_SOURCE) private readonly dataSource: DataSource) {}

  // Ejecuta una operación en el esquema concreto del gestor.
  // Espera a que el gestor esté preparado, reserva una conexión y, en una
  // transacción, fija el search_path al esquema y ejecuta el trabajo.
  async ejecutar<T>(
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
  // se resuelve si el esquema y las tablas del gestor existen.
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
  // el esquema, las tablas estaciones (con su índice por ubicación), bicicletas
  // (con su índice por estación) y limites_plan. PostGIS debe estar ya instalado
  // en la base de datos.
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
      // estacion_id admite NULL para las bicicletas en tránsito. IF NOT EXISTS no
      // cambia una tabla que ya existe: añadir columnas después exige migrarla.
      await runner.query(`
        CREATE TABLE IF NOT EXISTS ${esquema}.bicicletas (
          id uuid PRIMARY KEY,
          codigo varchar(20) NOT NULL UNIQUE,
          modelo varchar(100) NOT NULL,
          estado varchar(20) NOT NULL,
          estacion_id uuid REFERENCES ${esquema}.estaciones (id),
          alta timestamptz NOT NULL
        )`);
      await runner.query(
        `CREATE INDEX IF NOT EXISTS bicicletas_estacion_id
           ON ${esquema}.bicicletas (estacion_id)`,
      );
      // Una fila por recurso limitado. maximo NULL = sin límite
      await runner.query(`
        CREATE TABLE IF NOT EXISTS ${esquema}.limites_plan (
          recurso varchar(30) PRIMARY KEY,
          maximo integer
        )`);
      if (plan !== undefined) {
        // Provisional: los dos límites se siembran una sola vez, con el plan de
        // la primera alta de estación o de bicicleta. TODO: Sustituir cuando se
        // implementen los eventos suscripciones.gestor.alta y
        // suscripciones.plan.cambiado.
        await runner.query(
          `INSERT INTO ${esquema}.limites_plan (recurso, maximo)
           VALUES ($1, $2), ($3, $4) ON CONFLICT DO NOTHING`,
          [
            RECURSO_ESTACIONES,
            PoliticaPlan.maximoEstaciones(plan),
            RECURSO_BICICLETAS,
            PoliticaPlan.maximoBicicletas(plan),
          ],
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

import { Injectable } from '@nestjs/common';
import { Estacion } from '../../domain/aggregates/estacion';
import { Plan } from '../../domain/plan';
import {
  EstacionRepository,
  ResultadoAlta,
} from '../../domain/repositories/estacion.repository';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EsquemaGestor } from './esquema-gestor';
import { EstacionEntity } from './estacion.entity';
import { EstacionMapper } from './estacion.mapper';
import { bloquearLimite, RECURSO_ESTACIONES } from './limites-plan';

// Adaptador de PostgreSQL + PostGIS. Cada operación es una transacción en el
// esquema del gestor (ver EsquemaGestor).
@Injectable()
export class EstacionPgRepository extends EstacionRepository {
  constructor(private readonly esquema: EsquemaGestor) {
    super();
  }

  async guardar(estacion: Estacion): Promise<void> {
    await this.esquema.ejecutar(estacion.gestorId, (manager) =>
      manager.save(EstacionEntity, EstacionMapper.toPersistence(estacion)),
    );
  }

  // Bloquea la fila de estaciones en limites_plan antes de contar: las altas de
  // un mismo gestor pasan de una en una y cada una cuenta lo que confirmó la
  // anterior.
  // Todo va por la conexión de la transacción (manager): pedir otra al pool
  // con la fila bloqueada podría dejarlo sin conexiones.
  registrarAlta(estacion: Estacion, plan: Plan): Promise<ResultadoAlta> {
    return this.esquema.ejecutar<ResultadoAlta>(
      estacion.gestorId,
      async (manager) => {
        const limite = await bloquearLimite(manager, RECURSO_ESTACIONES);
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
    return this.esquema.ejecutar(gestorId, (manager) =>
      manager.count(EstacionEntity),
    );
  }

  async listarPorGestor(gestorId: GestorId): Promise<Estacion[]> {
    const filas = await this.esquema.ejecutar(gestorId, (manager) =>
      manager.find(EstacionEntity, { order: { alta: 'ASC', id: 'ASC' } }),
    );
    return filas.map((fila) => EstacionMapper.fromPersistence(fila, gestorId));
  }

  async buscarPorId(
    gestorId: GestorId,
    id: EstacionId,
  ): Promise<Estacion | null> {
    const fila = await this.esquema.ejecutar(gestorId, (manager) =>
      manager.findOneBy(EstacionEntity, { id: id.valor }),
    );
    // Un id de otro gestor no está en este esquema: null, igual que si no existiera
    return fila === null
      ? null
      : EstacionMapper.fromPersistence(fila, gestorId);
  }
}

import { Injectable } from '@nestjs/common';
import type { Result } from '@app/core';
import type { EntityManager } from 'typeorm';
import { Bicicleta } from '../../domain/aggregates/bicicleta';
import { ErrorReglasAltaBicicleta } from '../../domain/errores';
import { Plan } from '../../domain/plan';
import {
  comprobarAltaBicicleta,
  SituacionAlta,
} from '../../domain/reglas-alta-bicicleta';
import { BicicletaRepository } from '../../domain/repositories/bicicleta.repository';
import { BicicletaId } from '../../domain/value-objects/bicicleta-id';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { BicicletaEntity } from './bicicleta.entity';
import { BicicletaMapper } from './bicicleta.mapper';
import { EsquemaGestor } from './esquema-gestor';
import { bloquearLimite, RECURSO_BICICLETAS } from './limites-plan';

// Capacidad de la estación (null si no existe en el esquema del gestor). Deja la
// fila bloqueada: nadie más ocupa huecos hasta el final de la transacción.
const bloquearEstacion = async (
  manager: EntityManager,
  estacionId: EstacionId,
): Promise<number | null> => {
  const filas = await manager.query<{ capacidad: number }[]>(
    'SELECT capacidad FROM estaciones WHERE id = $1 FOR UPDATE',
    [estacionId.valor],
  );
  return filas.length === 0 ? null : filas[0].capacidad;
};

// Primero los bloqueos y después las lecturas: una consulta lanzada tras
// conseguir el bloqueo ve lo que confirmó el alta anterior. Si se contara antes,
// dos altas simultáneas verían el mismo número.
const leerSituacion = async (
  manager: EntityManager,
  bicicleta: Bicicleta,
): Promise<SituacionAlta> => {
  const limiteBicicletas = await bloquearLimite(manager, RECURSO_BICICLETAS);
  const capacidadEstacion = await bloquearEstacion(
    manager,
    bicicleta.estacionId,
  );
  return {
    limiteBicicletas,
    capacidadEstacion,
    codigoRepetido: await manager.existsBy(BicicletaEntity, {
      codigo: bicicleta.codigo.valor,
    }),
    bicicletasDelGestor: await manager.count(BicicletaEntity),
    bicicletasEnEstacion: await manager.countBy(BicicletaEntity, {
      estacionId: bicicleta.estacionId.valor,
    }),
  };
};

// Adaptador de PostgreSQL. Cada operación es una transacción en el esquema del
// gestor (ver EsquemaGestor).
@Injectable()
export class BicicletaPgRepository extends BicicletaRepository {
  constructor(private readonly esquema: EsquemaGestor) {
    super();
  }

  registrarAlta(
    bicicleta: Bicicleta,
    plan: Plan,
  ): Promise<Result<void, ErrorReglasAltaBicicleta>> {
    return this.esquema.ejecutar(
      bicicleta.gestorId,
      async (manager) => {
        const situacion = await leerSituacion(manager, bicicleta);
        const resultado = comprobarAltaBicicleta(bicicleta, situacion);
        if (resultado.ok) {
          await manager.insert(
            BicicletaEntity,
            BicicletaMapper.toPersistence(bicicleta),
          );
        }
        return resultado;
      },
      plan,
    );
  }

  async listarPorEstacion(
    gestorId: GestorId,
    estacionId: EstacionId,
  ): Promise<Bicicleta[]> {
    const filas = await this.esquema.ejecutar(gestorId, (manager) =>
      manager.find(BicicletaEntity, {
        where: { estacionId: estacionId.valor },
        order: { codigo: 'ASC' },
      }),
    );
    return filas.map((fila) => BicicletaMapper.fromPersistence(fila, gestorId));
  }

  async buscarPorId(
    gestorId: GestorId,
    id: BicicletaId,
  ): Promise<Bicicleta | null> {
    const fila = await this.esquema.ejecutar(gestorId, (manager) =>
      manager.findOneBy(BicicletaEntity, { id: id.valor }),
    );
    return fila === null
      ? null
      : BicicletaMapper.fromPersistence(fila, gestorId);
  }
}

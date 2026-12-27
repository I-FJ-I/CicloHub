import { Injectable } from '@nestjs/common';
import type { Result } from '@app/core';
import { Bicicleta } from '../../domain/aggregates/bicicleta';
import { ErrorReglasAltaBicicleta } from '../../domain/errores';
import { Plan, PoliticaPlan } from '../../domain/plan';
import { comprobarAltaBicicleta } from '../../domain/reglas-alta-bicicleta';
import { BicicletaRepository } from '../../domain/repositories/bicicleta.repository';
import { EstacionRepository } from '../../domain/repositories/estacion.repository';
import { BicicletaId } from '../../domain/value-objects/bicicleta-id';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';

// Adaptador en memoria: sirve para los tests
@Injectable()
export class BicicletaMemoryRepository extends BicicletaRepository {
  private readonly bicicletas = new Map<string, Bicicleta>();

  // Límite de cada gestor, fijado en su primera alta (null = sin límite)
  private readonly limites = new Map<string, number | null>();

  constructor(private readonly estaciones: EstacionRepository) {
    super();
  }

  async registrarAlta(
    bicicleta: Bicicleta,
    plan: Plan,
  ): Promise<Result<void, ErrorReglasAltaBicicleta>> {
    const estacion = await this.estaciones.buscarPorId(
      bicicleta.gestorId,
      bicicleta.estacionId,
    );

    // Desde aquí no hay ningún await: ninguna otra alta puede intercalarse
    const delGestor = this.delGestor(bicicleta.gestorId);
    const resultado = comprobarAltaBicicleta(bicicleta, {
      capacidadEstacion: estacion?.capacidad.valor ?? null,
      codigoRepetido: delGestor.some((b) => b.codigo.equals(bicicleta.codigo)),
      limiteBicicletas: this.limiteDe(bicicleta.gestorId, plan),
      bicicletasDelGestor: delGestor.length,
      bicicletasEnEstacion: delGestor.filter((b) =>
        b.estacionId.equals(bicicleta.estacionId),
      ).length,
    });
    if (resultado.ok) {
      this.bicicletas.set(bicicleta.id.id, bicicleta);
    }
    return resultado;
  }

  listarPorEstacion(
    gestorId: GestorId,
    estacionId: EstacionId,
  ): Promise<Bicicleta[]> {
    return Promise.resolve(
      this.delGestor(gestorId)
        .filter((b) => b.estacionId.equals(estacionId))
        .sort((a, b) => a.codigo.valor.localeCompare(b.codigo.valor)),
    );
  }

  buscarPorId(gestorId: GestorId, id: BicicletaId): Promise<Bicicleta | null> {
    const bicicleta = this.bicicletas.get(id.valor);
    return Promise.resolve(
      bicicleta?.gestorId.equals(gestorId) ? bicicleta : null,
    );
  }

  private delGestor(gestorId: GestorId): Bicicleta[] {
    return [...this.bicicletas.values()].filter((b) =>
      b.gestorId.equals(gestorId),
    );
  }

  private limiteDe(gestorId: GestorId, plan: Plan): number | null {
    let limite = this.limites.get(gestorId.valor);
    if (limite === undefined) {
      limite = PoliticaPlan.maximoBicicletas(plan);
      this.limites.set(gestorId.valor, limite);
    }
    return limite;
  }
}

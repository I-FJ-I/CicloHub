import { Injectable } from '@nestjs/common';
import { Estacion } from '../../domain/aggregates/estacion';
import {
  EstacionRepository,
  ResultadoAlta,
} from '../../domain/repositories/estacion.repository';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { Plan, PoliticaPlan } from '../../domain/plan';

// Adaptador en memoria: sirve para los tests
@Injectable()
export class EstacionMemoryRepository extends EstacionRepository {
  private readonly estaciones = new Map<string, Estacion>();

  // Límite de cada gestor, fijado en su primera alta (null = sin límite)
  private readonly limites = new Map<string, number | null>();

  guardar(estacion: Estacion): Promise<void> {
    this.estaciones.set(estacion.id.id, estacion);
    return Promise.resolve();
  }

  contarPorGestor(gestorId: GestorId): Promise<number> {
    return this.listarPorGestor(gestorId).then(
      (estaciones) => estaciones.length,
    );
  }

  listarPorGestor(gestorId: GestorId): Promise<Estacion[]> {
    const delGestor = [...this.estaciones.values()].filter((estacion) =>
      estacion.gestorId.equals(gestorId),
    );
    return Promise.resolve(delGestor);
  }

  buscarPorId(gestorId: GestorId, id: EstacionId): Promise<Estacion | null> {
    const estacion = this.estaciones.get(id.valor);
    if (!estacion?.gestorId.equals(gestorId)) {
      return Promise.resolve(null);
    }
    return Promise.resolve(estacion);
  }

  registrarAlta(estacion: Estacion, plan: Plan): Promise<ResultadoAlta> {
    let limite = this.limites.get(estacion.gestorId.valor);

    // Si no tiene guardado un límite, lo lee de su plan y lo guarda.
    // TODO: Actualizar el límite si el plan cambia.
    if (limite === undefined) {
      limite = PoliticaPlan.maximoEstaciones(plan);
      this.limites.set(estacion.gestorId.valor, limite);
    }

    const actual = [...this.estaciones.values()].filter((e) =>
      estacion.gestorId.equals(e.gestorId),
    ).length;

    if (limite != null && actual >= limite) {
      return Promise.resolve({ guardada: false, limite });
    }

    this.estaciones.set(estacion.id.id, estacion);
    return Promise.resolve({ guardada: true });
  }
}

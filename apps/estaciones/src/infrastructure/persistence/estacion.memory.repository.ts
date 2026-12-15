import { Injectable } from '@nestjs/common';
import { Estacion } from '../../domain/aggregates/estacion';
import { EstacionRepository } from '../../domain/repositories/estacion.repository';
import { GestorId } from '../../domain/value-objects/gestor-id';

// Adaptador en memoria: sirve para los tests y para arrancar el
// servicio hasta que exista el adaptador de PostgreSQL.
@Injectable()
export class EstacionMemoryRepository extends EstacionRepository {
  private readonly estaciones = new Map<string, Estacion>();

  guardar(estacion: Estacion): Promise<void> {
    this.estaciones.set(estacion.id.id, estacion);
    return Promise.resolve();
  }

  contarPorGestor(gestorId: GestorId): Promise<number> {
    const total = [...this.estaciones.values()].filter((estacion) =>
      estacion.gestorId.equals(gestorId),
    ).length;
    return Promise.resolve(total);
  }
}

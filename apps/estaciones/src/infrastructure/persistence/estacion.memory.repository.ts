import { Injectable } from '@nestjs/common';
import { Estacion } from '../../domain/aggregates/estacion';
import { EstacionRepository } from '../../domain/repositories/estacion.repository';

// Adaptador en memoria: sirve para los tests y para arrancar el
// servicio hasta que exista el adaptador de PostgreSQL.
@Injectable()
export class EstacionMemoryRepository extends EstacionRepository {
  private readonly estaciones = new Map<string, Estacion>();

  guardar(estacion: Estacion): Promise<void> {
    this.estaciones.set(estacion.id.id, estacion);
    return Promise.resolve();
  }

  contarPorGestor(gestorId: string): Promise<number> {
    const total = [...this.estaciones.values()].filter(
      (estacion) => estacion.gestorId === gestorId,
    ).length;
    return Promise.resolve(total);
  }
}

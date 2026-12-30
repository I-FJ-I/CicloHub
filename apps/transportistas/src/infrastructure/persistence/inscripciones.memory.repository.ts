import { InscripcionesRepository } from '../../domain/repositories/inscripciones.repository';
import type { EstacionId } from '../../domain/value-objects/estacion-id';

interface Inscripcion {
  transportistaId: number;
  estacionId: EstacionId;
}

// Adaptador en memoria: solo sirve para tests.
export class InscripcionesMemoryRepository extends InscripcionesRepository {
  filas: Inscripcion[] = [];

  listarEstaciones(transportistaId: number): Promise<EstacionId[]> {
    return Promise.resolve(
      this.filas
        .filter((f) => f.transportistaId === transportistaId)
        .map((f) => f.estacionId),
    );
  }

  existe(transportistaId: number, estacionId: EstacionId): Promise<boolean> {
    return Promise.resolve(
      this.filas.some((f) => this.coincide(f, transportistaId, estacionId)),
    );
  }

  guardar(transportistaId: number, estacionId: EstacionId): Promise<void> {
    this.filas.push({ transportistaId, estacionId });
    return Promise.resolve();
  }

  eliminar(transportistaId: number, estacionId: EstacionId): Promise<void> {
    this.filas = this.filas.filter(
      (f) => !this.coincide(f, transportistaId, estacionId),
    );
    return Promise.resolve();
  }

  private coincide(
    fila: Inscripcion,
    transportistaId: number,
    estacionId: EstacionId,
  ): boolean {
    return (
      fila.transportistaId === transportistaId &&
      fila.estacionId.equals(estacionId)
    );
  }
}

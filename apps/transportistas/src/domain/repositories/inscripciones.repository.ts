import type { EstacionId } from '../value-objects/estacion-id';

// Puerto de salida. Una inscripción es solo la pareja transportista y
// estación: de la estación no se guarda nada más.
export abstract class InscripcionesRepository {
  // Estaciones en las que está inscrito el transportista.
  abstract listarEstaciones(transportistaId: number): Promise<EstacionId[]>;
  abstract existe(
    transportistaId: number,
    estacionId: EstacionId,
  ): Promise<boolean>;

  abstract guardar(
    transportistaId: number,
    estacionId: EstacionId,
  ): Promise<void>;

  // NO falla si la inscripción no existe.
  abstract eliminar(
    transportistaId: number,
    estacionId: EstacionId,
  ): Promise<void>;
}

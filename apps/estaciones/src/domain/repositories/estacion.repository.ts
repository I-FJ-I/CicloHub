import { Estacion } from '../aggregates/estacion';
import { EstacionId } from '../value-objects/estacion-id';
import { GestorId } from '../value-objects/gestor-id';

// Puerto de salida. Clase abstracta para poder usarla como token
// de inyección en NestJS.
export abstract class EstacionRepository {
  abstract guardar(estacion: Estacion): Promise<void>;
  abstract contarPorGestor(gestorId: GestorId): Promise<number>;
  abstract listarPorGestor(gestorId: GestorId): Promise<Estacion[]>;
  // null si no existe o es de otro gestor
  abstract buscarPorId(
    gestorId: GestorId,
    id: EstacionId,
  ): Promise<Estacion | null>;
}

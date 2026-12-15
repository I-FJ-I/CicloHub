import { Estacion } from '../aggregates/estacion';
import { GestorId } from '../value-objects/gestor-id';

// Puerto de salida. Clase abstracta para poder usarla como token
// de inyección en NestJS
export abstract class EstacionRepository {
  abstract guardar(estacion: Estacion): Promise<void>;
  abstract contarPorGestor(gestorId: GestorId): Promise<number>;
}

import { Estacion } from '../aggregates/estacion';

// Puerto de salida. Clase abstracta para poder usarla como token
// de inyección en NestJS
export abstract class EstacionRepository {
  abstract guardar(estacion: Estacion): Promise<void>;
  abstract contarPorGestor(gestorId: string): Promise<number>;
}

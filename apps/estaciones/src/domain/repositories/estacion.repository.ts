import { Estacion } from '../aggregates/estacion';
import { Plan } from '../plan';
import { EstacionId } from '../value-objects/estacion-id';
import { GestorId } from '../value-objects/gestor-id';

// Resultado de un alta. True si se guarda con éxito, false si no se guarda,
// devolviendo el límite que se ha aplicado.
export type ResultadoAlta =
  { guardada: true } | { guardada: false; limite: number };

// Puerto de salida. Clase abstracta para poder usarla como token
// de inyección en NestJS.
export abstract class EstacionRepository {
  // Guarda sin comprobar el límite del plan.
  abstract guardar(estacion: Estacion): Promise<void>;
  abstract contarPorGestor(gestorId: GestorId): Promise<number>;
  abstract listarPorGestor(gestorId: GestorId): Promise<Estacion[]>;
  // null si no existe o es de otro gestor
  abstract buscarPorId(
    gestorId: GestorId,
    id: EstacionId,
  ): Promise<Estacion | null>;

  // Da de alta una estación comprobando el límite de estaciones del gestor.
  // El repositorio NO se encarga de lanzar la excepción LimitePlanAlcanzadoError,
  // al ser un error de dominio.
  abstract registrarAlta(
    estacion: Estacion,
    plan: Plan,
  ): Promise<ResultadoAlta>;
}

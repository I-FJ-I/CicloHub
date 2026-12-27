import type { Result } from '@app/core';
import { Bicicleta } from '../aggregates/bicicleta';
import { ErrorReglasAltaBicicleta } from '../errores';
import { Plan } from '../plan';
import { BicicletaId } from '../value-objects/bicicleta-id';
import { EstacionId } from '../value-objects/estacion-id';
import { GestorId } from '../value-objects/gestor-id';

// Puerto de salida. Clase abstracta para poder usarla como token
// de inyección en NestJS.
export abstract class BicicletaRepository {
  // Lee la situación, aplica comprobarAltaBicicleta y guarda, todo en una
  // operación atómica: dos altas simultáneas no pueden saltarse las reglas.
  abstract registrarAlta(
    bicicleta: Bicicleta,
    plan: Plan,
  ): Promise<Result<void, ErrorReglasAltaBicicleta>>;

  abstract listarPorEstacion(
    gestorId: GestorId,
    estacionId: EstacionId,
  ): Promise<Bicicleta[]>;

  // null si no existe o es de otro gestor
  abstract buscarPorId(
    gestorId: GestorId,
    id: BicicletaId,
  ): Promise<Bicicleta | null>;
}

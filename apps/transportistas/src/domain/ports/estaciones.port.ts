import type { Result } from '@app/core';
import type {
  EstacionNoEncontradaError,
  PasarelaNoDisponibleError,
} from '../errores';
import type { Estacion } from '../estacion';
import type { EstacionId } from '../value-objects/estacion-id';

// Puerto de salida hacia las estaciones de CicloHub.
export abstract class EstacionesPort {
  abstract listar(): Promise<Result<Estacion[], PasarelaNoDisponibleError>>;

  abstract obtener(
    id: EstacionId,
  ): Promise<
    Result<Estacion, EstacionNoEncontradaError | PasarelaNoDisponibleError>
  >;
}

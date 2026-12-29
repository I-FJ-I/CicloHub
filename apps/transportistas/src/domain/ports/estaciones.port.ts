import type { Result } from '@app/core';
import type {
  DisponibilidadNoCalculadaError,
  EstacionNoEncontradaError,
  PasarelaNoDisponibleError,
} from '../errores';
import type { Disponibilidad, Estacion } from '../estacion';
import type { EstacionId } from '../value-objects/estacion-id';

// Puerto de salida hacia las estaciones de CicloHub.
export abstract class EstacionesPort {
  abstract listar(
    nombre?: string,
  ): Promise<Result<Estacion[], PasarelaNoDisponibleError>>;

  abstract obtener(
    id: EstacionId,
  ): Promise<
    Result<Estacion, EstacionNoEncontradaError | PasarelaNoDisponibleError>
  >;

  // Se debe llamar solo para aquellas estaciones existentes; devuelve 404
  // tanto si la estación no existe como si la disponibilidad aún no está calculada.
  abstract disponibilidad(
    id: EstacionId,
  ): Promise<
    Result<
      Disponibilidad,
      DisponibilidadNoCalculadaError | PasarelaNoDisponibleError
    >
  >;
}

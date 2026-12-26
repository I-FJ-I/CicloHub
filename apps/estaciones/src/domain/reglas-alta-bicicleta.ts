import { err, ok, Result } from '@app/core';
import type { Bicicleta } from './aggregates/bicicleta';
import {
  CodigoBicicletaRepetidoError,
  ErrorReglasAltaBicicleta,
  EstacionNoEncontradaError,
  EstacionSinHuecosError,
  LimiteBicicletasAlcanzadoError,
} from './errores';

// Lo que hay guardado en el momento del alta
export interface SituacionAlta {
  capacidadEstacion: number | null; // null = la estación no existe
  codigoRepetido: boolean;
  limiteBicicletas: number | null; // null = sin límite
  bicicletasDelGestor: number;
  bicicletasEnEstacion: number;
}

// Servicio de dominio: son reglas entre varias bicicletas y su estación, así que
// no pertenecen a un único agregado. El repositorio lee la situación y llama a
// esta función dentro de la misma transacción en la que guarda.
export const comprobarAltaBicicleta = (
  bicicleta: Bicicleta,
  situacion: SituacionAlta,
): Result<void, ErrorReglasAltaBicicleta> => {
  const { capacidadEstacion, limiteBicicletas } = situacion;
  if (capacidadEstacion === null) {
    return err(new EstacionNoEncontradaError(bicicleta.estacionId.valor));
  }
  if (situacion.codigoRepetido) {
    return err(new CodigoBicicletaRepetidoError(bicicleta.codigo.valor));
  }
  if (
    limiteBicicletas !== null &&
    situacion.bicicletasDelGestor >= limiteBicicletas
  ) {
    return err(new LimiteBicicletasAlcanzadoError(limiteBicicletas));
  }
  if (situacion.bicicletasEnEstacion >= capacidadEstacion) {
    return err(new EstacionSinHuecosError(bicicleta.estacionId.valor));
  }
  return ok(undefined);
};

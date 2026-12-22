import { DomainError } from '@app/core';
import { Plan } from './plan';

export class GestorIdInvalidoError implements DomainError {
  readonly codigo = 'GESTOR_ID_INVALIDO';
  readonly mensaje: string;

  constructor(gestorId: string) {
    this.mensaje = `El identificador del gestor debe ser un UUID v4: ${gestorId}`;
  }
}

export class EstacionIdInvalidoError implements DomainError {
  readonly codigo = 'ESTACION_ID_INVALIDO';
  readonly mensaje: string;

  constructor(id: string) {
    this.mensaje = `El identificador de la estación debe ser un UUID v4: ${id}`;
  }
}

// Mismo error si no existe o si es de otro gestor: no se revela que existe
export class EstacionNoEncontradaError implements DomainError {
  readonly codigo = 'ESTACION_NO_ENCONTRADA';
  readonly mensaje: string;

  constructor(id: string) {
    this.mensaje = `No existe la estación ${id}`;
  }
}

export class NombreEstacionVacioError implements DomainError {
  readonly codigo = 'NOMBRE_VACIO';
  readonly mensaje = 'El nombre de la estación no puede estar vacío';
}

export class NombreEstacionDemasiadoLargoError implements DomainError {
  readonly codigo = 'NOMBRE_DEMASIADO_LARGO';
  readonly mensaje: string;

  constructor(longitud: number, longitudMaxima: number) {
    this.mensaje = `El nombre de la estación tiene ${longitud} caracteres y el máximo es ${longitudMaxima}`;
  }
}

export class CapacidadInvalidaError implements DomainError {
  readonly codigo = 'CAPACIDAD_INVALIDA';
  readonly mensaje: string;

  constructor(capacidad: number) {
    this.mensaje = `La capacidad debe ser un entero positivo: ${capacidad}`;
  }
}

export class LatitudInvalidaError implements DomainError {
  readonly codigo = 'LATITUD_INVALIDA';
  readonly mensaje: string;

  constructor(latitud: number) {
    this.mensaje = `La latitud debe estar entre -90 y 90: ${latitud}`;
  }
}

export class LongitudInvalidaError implements DomainError {
  readonly codigo = 'LONGITUD_INVALIDA';
  readonly mensaje: string;

  constructor(longitud: number) {
    this.mensaje = `La longitud debe estar entre -180 y 180: ${longitud}`;
  }
}

export class LimitePlanAlcanzadoError implements DomainError {
  readonly codigo = 'LIMITE_PLAN_ALCANZADO';
  readonly mensaje: string;

  constructor(plan: Plan, limite: number) {
    this.mensaje = `El plan ${plan} permite como máximo ${limite} estaciones`;
  }
}

// La estación existe, pero su disponibilidad aún no está en Redis
// (consistencia eventual: el proyector todavía no ha procesado el evento)
export class DisponibilidadNoCalculadaError implements DomainError {
  readonly codigo = 'DISPONIBILIDAD_NO_CALCULADA';
  readonly mensaje: string;

  constructor(id: string) {
    this.mensaje = `La disponibilidad de la estación ${id} aún no está calculada`;
  }
}

export type ErrorNombreEstacion =
  NombreEstacionVacioError | NombreEstacionDemasiadoLargoError;

export type ErrorCoordenadas = LatitudInvalidaError | LongitudInvalidaError;

export type ErrorCrearEstacion =
  | GestorIdInvalidoError
  | ErrorNombreEstacion
  | CapacidadInvalidaError
  | ErrorCoordenadas;

export type ErrorAltaEstacion = ErrorCrearEstacion | LimitePlanAlcanzadoError;

export type ErrorListarEstaciones = GestorIdInvalidoError;

export type ErrorObtenerEstacion =
  GestorIdInvalidoError | EstacionIdInvalidoError | EstacionNoEncontradaError;

export type ErrorObtenerDisponibilidad =
  ErrorObtenerEstacion | DisponibilidadNoCalculadaError;

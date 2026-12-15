import { DomainError } from '@app/core';
import { Plan } from './plan';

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

export class NombreEstacionInvalidoError implements DomainError {
  readonly codigo = 'NOMBRE_INVALIDO';
  readonly mensaje = 'El nombre de la estación no puede estar vacío';
}

export class CapacidadInvalidaError implements DomainError {
  readonly codigo = 'CAPACIDAD_INVALIDA';
  readonly mensaje: string;

  constructor(capacidad: number) {
    this.mensaje = `La capacidad debe ser un entero positivo: ${capacidad}`;
  }
}

export class LimitePlanAlcanzadoError implements DomainError {
  readonly codigo = 'LIMITE_PLAN_ALCANZADO';
  readonly mensaje: string;

  constructor(plan: Plan, limite: number) {
    this.mensaje = `El plan ${plan} permite como máximo ${limite} estaciones`;
  }
}

export type ErrorCoordenadas = LatitudInvalidaError | LongitudInvalidaError;

export type ErrorCrearEstacion =
  NombreEstacionInvalidoError | CapacidadInvalidaError | ErrorCoordenadas;

export type ErrorAltaEstacion = ErrorCrearEstacion | LimitePlanAlcanzadoError;

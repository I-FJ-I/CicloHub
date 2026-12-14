import { DomainError } from '@app/core';
import { Plan } from './plan';

export class CoordenadasInvalidasError implements DomainError {
  readonly codigo = 'COORDENADAS_INVALIDAS';
  readonly mensaje: string;

  constructor(lat: number, lon: number) {
    this.mensaje = `Coordenadas fuera de rango: (${lat}, ${lon})`;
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

export type ErrorCrearEstacion =
  | CoordenadasInvalidasError
  | NombreEstacionInvalidoError
  | CapacidadInvalidaError;

export type ErrorAltaEstacion = ErrorCrearEstacion | LimitePlanAlcanzadoError;

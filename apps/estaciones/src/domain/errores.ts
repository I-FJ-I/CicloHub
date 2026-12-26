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

// ---- Bicicletas ----

export class BicicletaIdInvalidoError implements DomainError {
  readonly codigo = 'BICICLETA_ID_INVALIDO';
  readonly mensaje: string;

  constructor(id: string) {
    this.mensaje = `El identificador de la bicicleta debe ser un UUID v4: ${id}`;
  }
}

// Mismo error si no existe o si es de otro gestor: no se revela que existe
export class BicicletaNoEncontradaError implements DomainError {
  readonly codigo = 'BICICLETA_NO_ENCONTRADA';
  readonly mensaje: string;

  constructor(id: string) {
    this.mensaje = `No existe la bicicleta ${id}`;
  }
}

export class CodigoBicicletaVacioError implements DomainError {
  readonly codigo = 'CODIGO_BICICLETA_VACIO';
  readonly mensaje = 'El código de la bicicleta no puede estar vacío';
}

export class CodigoBicicletaDemasiadoLargoError implements DomainError {
  readonly codigo = 'CODIGO_BICICLETA_DEMASIADO_LARGO';
  readonly mensaje: string;

  constructor(longitud: number, longitudMaxima: number) {
    this.mensaje = `El código de la bicicleta tiene ${longitud} caracteres y el máximo es ${longitudMaxima}`;
  }
}

export class CodigoBicicletaCaracteresInvalidosError implements DomainError {
  readonly codigo = 'CODIGO_BICICLETA_CARACTERES_INVALIDOS';
  readonly mensaje: string;

  constructor(codigo: string) {
    this.mensaje = `El código de la bicicleta solo admite letras sin tilde, números y guiones: ${codigo}`;
  }
}

export class CodigoBicicletaRepetidoError implements DomainError {
  readonly codigo = 'CODIGO_BICICLETA_REPETIDO';
  readonly mensaje: string;

  constructor(codigo: string) {
    this.mensaje = `Ya existe una bicicleta con el código ${codigo}`;
  }
}

export class ModeloBicicletaVacioError implements DomainError {
  readonly codigo = 'MODELO_BICICLETA_VACIO';
  readonly mensaje = 'El modelo de la bicicleta no puede estar vacío';
}

export class ModeloBicicletaDemasiadoLargoError implements DomainError {
  readonly codigo = 'MODELO_BICICLETA_DEMASIADO_LARGO';
  readonly mensaje: string;

  constructor(longitud: number, longitudMaxima: number) {
    this.mensaje = `El modelo de la bicicleta tiene ${longitud} caracteres y el máximo es ${longitudMaxima}`;
  }
}

export class EstadoBicicletaInvalidoError implements DomainError {
  readonly codigo = 'ESTADO_BICICLETA_INVALIDO';
  readonly mensaje: string;

  constructor(estado: string) {
    this.mensaje = `El estado de la bicicleta no es válido: ${estado}`;
  }
}

export class LimiteBicicletasAlcanzadoError implements DomainError {
  readonly codigo = 'LIMITE_BICICLETAS_ALCANZADO';
  readonly mensaje: string;

  constructor(limite: number) {
    this.mensaje = `El plan del gestor permite como máximo ${limite} bicicletas`;
  }
}

export class EstacionSinHuecosError implements DomainError {
  readonly codigo = 'ESTACION_SIN_HUECOS';
  readonly mensaje: string;

  constructor(estacionId: string) {
    this.mensaje = `La estación ${estacionId} no tiene huecos libres`;
  }
}

export type ErrorNombreEstacion =
  NombreEstacionVacioError | NombreEstacionDemasiadoLargoError;

export type ErrorCodigoBicicleta =
  | CodigoBicicletaVacioError
  | CodigoBicicletaDemasiadoLargoError
  | CodigoBicicletaCaracteresInvalidosError;

export type ErrorModeloBicicleta =
  ModeloBicicletaVacioError | ModeloBicicletaDemasiadoLargoError;

export type ErrorCrearBicicleta =
  | GestorIdInvalidoError
  | ErrorCodigoBicicleta
  | ErrorModeloBicicleta
  | EstacionIdInvalidoError;

// Reglas que dependen de lo que ya hay guardado
export type ErrorReglasAltaBicicleta =
  | EstacionNoEncontradaError
  | CodigoBicicletaRepetidoError
  | LimiteBicicletasAlcanzadoError
  | EstacionSinHuecosError;

export type ErrorAltaBicicleta = ErrorCrearBicicleta | ErrorReglasAltaBicicleta;

export type ErrorObtenerBicicleta =
  GestorIdInvalidoError | BicicletaIdInvalidoError | BicicletaNoEncontradaError;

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

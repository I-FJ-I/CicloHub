import { DomainError } from '@app/core';

export class NombreTransportistaVacioError implements DomainError {
  readonly codigo = 'NOMBRE_VACIO';
  readonly mensaje = 'Escribe tu nombre.';
}
export class NombreTransportistaDemasiadoLargoError implements DomainError {
  readonly codigo = 'NOMBRE_DEMASIADO_LARGO';
  readonly mensaje: string;
  constructor(longitud: number, longitudMaxima: number) {
    this.mensaje = `El nombre tiene ${longitud} caracteres y el máximo es ${longitudMaxima}. Acórtalo.`;
  }
}
export class EmailFormatoInvalidoError implements DomainError {
  readonly codigo = 'EMAIL_FORMATO_INVALIDO';
  readonly mensaje = 'Escribe un email válido, por ejemplo jesus@ejemplo.com.';
}
export class EmailDemasiadoLargoError implements DomainError {
  readonly codigo = 'EMAIL_DEMASIADO_LARGO';
  readonly mensaje: string;
  constructor(longitud: number, longitudMaxima: number) {
    this.mensaje = `El email tiene ${longitud} caracteres y el máximo es ${longitudMaxima}. Usa otro más corto.`;
  }
}

export class ContrasenaCortaError implements DomainError {
  readonly codigo = 'CONTRASENA_CORTA';
  readonly mensaje: string;

  constructor(longitudMinima: number) {
    this.mensaje = `La contraseña debe tener al menos ${longitudMinima} caracteres. Una frase fácil de recordar sirve.`;
  }
}

export class ContrasenaLargaError implements DomainError {
  readonly codigo = 'CONTRASENA_LARGA';
  readonly mensaje: string;

  constructor(bytesMaximos: number) {
    this.mensaje = `La contraseña es demasiado larga: el máximo son ${bytesMaximos} bytes (unos ${bytesMaximos} caracteres si no usas tildes ni símbolos). Acórtala.`;
  }
}

export class CredencialesInvalidasError implements DomainError {
  readonly codigo = 'CREDENCIALES_INVALIDAS';
  readonly mensaje =
    'El email o la contraseña no son correctos. Revísalos e inténtalo otra vez.';
}

// Error interno: lo usa el servicio para saber que el email ya estaba. NO
// debe llegar a la persona que se registra.
export class EmailYaRegistradoError implements DomainError {
  readonly codigo = 'EMAIL_YA_REGISTRADO';
  readonly mensaje = 'No hemos podido crear la cuenta';
}

export class EstacionIdInvalidoError implements DomainError {
  readonly codigo = 'ESTACION_ID_INVALIDO';
  readonly mensaje = 'El identificador de la estación no es válido.';
}

export class EstacionNoEncontradaError implements DomainError {
  readonly codigo = 'ESTACION_NO_ENCONTRADA';
  readonly mensaje = 'Esta estación ya no existe.';
}

export class PasarelaNoDisponibleError implements DomainError {
  readonly codigo = 'PASARELA_NO_DISPONIBLE';
  readonly mensaje = 'No hemos podido consultar las estaciones.';
}

export class DisponibilidadNoCalculadaError implements DomainError {
  readonly codigo = 'DISPONIBILIDAD_NO_CALCULADA';
  readonly mensaje = 'Aún no sabemos cuántos huecos y bicis tiene.';
}

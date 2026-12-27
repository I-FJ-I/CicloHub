import { DomainError } from '@app/core';

export class NombreInvalidoError implements DomainError {
  readonly codigo = 'NOMBRE_INVALIDO';
  readonly mensaje = 'Escribe tu nombre completo, de 1 a 100 caracteres.';
}

export class EmailInvalidoError implements DomainError {
  readonly codigo = 'EMAIL_INVALIDO';
  readonly mensaje = 'Escribe un email válido, por ejemplo jesus@ejemplo.com.';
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

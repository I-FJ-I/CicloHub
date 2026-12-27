import { err, ok, Result, ValueObject } from '@app/core';
import {
  EmailFormatoInvalidoError,
  EmailDemasiadoLargoError,
} from '../errores';

// Longitud máxima de una dirección de correo (RFC 5321).
export const LONGITUD_MAXIMA_EMAIL = 254;

// Validación sencilla del formato de un email. No garantiza
// que el correo exista.
const FORMATO_EMAIL = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

interface EmailProps {
  valor: string;
}

export class Email extends ValueObject<EmailProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: EmailProps) {
    super(props);
  }

  // Guarda el email normalizado (sin espacios en los extremos y en minúsculas)
  // Ejemplo: jesus@ejemplo.com y JESUS@ejemplo.com serían el mismo correo.
  static crear(
    valor: string,
  ): Result<Email, EmailDemasiadoLargoError | EmailFormatoInvalidoError> {
    const email = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
    if (email.length > LONGITUD_MAXIMA_EMAIL) {
      return err(
        new EmailDemasiadoLargoError(email.length, LONGITUD_MAXIMA_EMAIL),
      );
    }
    if (!FORMATO_EMAIL.test(email)) return err(new EmailFormatoInvalidoError());
    return ok(new Email({ valor: email }));
  }
}

import { err, ok, Result, ValueObject } from '@app/core';
import { ContrasenaCortaError, ContrasenaLargaError } from '../errores';

export const LONGITUD_MINIMA_CONTRASENA = 15;

// Límite de entrada de bcrypt.
export const BYTES_MAXIMOS_CONTRASENA = 72;

interface ContrasenaProps {
  valor: string;
}

// Contraseña en claro, solo mientras se procesa la petición. NO se debe
// guardar NI escribir en un log. Se guarda su hash.
export class Contrasena extends ValueObject<ContrasenaProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: ContrasenaProps) {
    super(props);
  }

  // No exige nada más allá de la longitud de la contraseña. Por ello,
  // hay que tener en cuenta los carácteres especiales y los espacios.
  static crear(
    valor: string,
  ): Result<Contrasena, ContrasenaCortaError | ContrasenaLargaError> {
    // Se normaliza a NFC
    const contrasena = typeof valor === 'string' ? valor.normalize('NFC') : '';
    // Para el mínimo se cuentan caracteres; para el máximo, bytes en UTF-8,
    // una ñ ocupa 2 bytes y un emoji, 4.
    if (Array.from(contrasena).length < LONGITUD_MINIMA_CONTRASENA) {
      return err(new ContrasenaCortaError(LONGITUD_MINIMA_CONTRASENA));
    }
    if (Buffer.byteLength(contrasena, 'utf8') > BYTES_MAXIMOS_CONTRASENA) {
      return err(new ContrasenaLargaError(BYTES_MAXIMOS_CONTRASENA));
    }
    return ok(new Contrasena({ valor: contrasena }));
  }
}

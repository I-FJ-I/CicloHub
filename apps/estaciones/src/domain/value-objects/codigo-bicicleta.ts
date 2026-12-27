import { err, ok, Result, ValueObject } from '@app/core';
import {
  CodigoBicicletaCaracteresInvalidosError,
  CodigoBicicletaDemasiadoLargoError,
  CodigoBicicletaVacioError,
  ErrorCodigoBicicleta,
} from '../errores';

export const LONGITUD_MAXIMA_CODIGO = 20;

const CARACTERES_VALIDOS = /^[a-z0-9-]+$/i;

interface CodigoBicicletaProps {
  valor: string;
}

// Código visible de la bicicleta, único dentro de cada gestor. Se guarda en
// mayúsculas: mu-001 y MU-001 son la misma bicicleta.
export class CodigoBicicleta extends ValueObject<CodigoBicicletaProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: CodigoBicicletaProps) {
    super(props);
  }

  static crear(valor: string): Result<CodigoBicicleta, ErrorCodigoBicicleta> {
    const codigo = typeof valor === 'string' ? valor.trim() : '';
    if (!codigo) {
      return err(new CodigoBicicletaVacioError());
    }
    if (codigo.length > LONGITUD_MAXIMA_CODIGO) {
      return err(
        new CodigoBicicletaDemasiadoLargoError(
          codigo.length,
          LONGITUD_MAXIMA_CODIGO,
        ),
      );
    }
    if (!CARACTERES_VALIDOS.test(codigo)) {
      return err(new CodigoBicicletaCaracteresInvalidosError(codigo));
    }
    return ok(new CodigoBicicleta({ valor: codigo.toUpperCase() }));
  }
}

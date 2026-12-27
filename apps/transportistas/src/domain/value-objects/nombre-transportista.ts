import { err, ok, Result, ValueObject } from '@app/core';
import { NombreInvalidoError } from '../errores';

export const LONGITUD_MINIMA_NOMBRE = 1;
export const LONGITUD_MAXIMA_NOMBRE = 100;

interface NombreTransportistaProps {
  valor: string;
}

export class NombreTransportista extends ValueObject<NombreTransportistaProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: NombreTransportistaProps) {
    super(props);
  }

  static crear(
    valor: string,
  ): Result<NombreTransportista, NombreInvalidoError> {
    const nombre = typeof valor === 'string' ? valor.trim() : '';
    const longitud = Array.from(nombre).length;
    if (
      longitud < LONGITUD_MINIMA_NOMBRE ||
      longitud > LONGITUD_MAXIMA_NOMBRE
    ) {
      return err(new NombreInvalidoError());
    }
    return ok(new NombreTransportista({ valor: nombre }));
  }
}

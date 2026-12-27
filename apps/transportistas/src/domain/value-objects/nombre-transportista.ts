import { err, ok, Result, ValueObject } from '@app/core';
import {
  NombreTransportistaDemasiadoLargoError,
  NombreTransportistaVacioError,
} from '../errores';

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
  ): Result<
    NombreTransportista,
    NombreTransportistaVacioError | NombreTransportistaDemasiadoLargoError
  > {
    const nombre = typeof valor === 'string' ? valor.trim() : '';
    if (!nombre) return err(new NombreTransportistaVacioError());
    const longitud = Array.from(nombre).length;
    if (longitud > LONGITUD_MAXIMA_NOMBRE) {
      return err(
        new NombreTransportistaDemasiadoLargoError(
          longitud,
          LONGITUD_MAXIMA_NOMBRE,
        ),
      );
    }
    return ok(new NombreTransportista({ valor: nombre }));
  }
}

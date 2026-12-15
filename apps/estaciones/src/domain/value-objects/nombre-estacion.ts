import { err, ok, Result, ValueObject } from '@app/core';
import {
  ErrorNombreEstacion,
  NombreEstacionDemasiadoLargoError,
  NombreEstacionVacioError,
} from '../errores';

export const LONGITUD_MAXIMA_NOMBRE = 100;

interface NombreEstacionProps {
  valor: string;
}

export class NombreEstacion extends ValueObject<NombreEstacionProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: NombreEstacionProps) {
    super(props);
  }

  static crear(valor: string): Result<NombreEstacion, ErrorNombreEstacion> {
    const nombre = typeof valor === 'string' ? valor.trim() : '';
    if (!nombre) {
      return err(new NombreEstacionVacioError());
    }
    if (nombre.length > LONGITUD_MAXIMA_NOMBRE) {
      return err(
        new NombreEstacionDemasiadoLargoError(
          nombre.length,
          LONGITUD_MAXIMA_NOMBRE,
        ),
      );
    }
    return ok(new NombreEstacion({ valor: nombre }));
  }
}

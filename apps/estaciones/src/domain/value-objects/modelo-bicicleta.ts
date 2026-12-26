import { err, ok, Result, ValueObject } from '@app/core';
import {
  ErrorModeloBicicleta,
  ModeloBicicletaDemasiadoLargoError,
  ModeloBicicletaVacioError,
} from '../errores';

export const LONGITUD_MAXIMA_MODELO = 100;

interface ModeloBicicletaProps {
  valor: string;
}

export class ModeloBicicleta extends ValueObject<ModeloBicicletaProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: ModeloBicicletaProps) {
    super(props);
  }

  static crear(valor: string): Result<ModeloBicicleta, ErrorModeloBicicleta> {
    const modelo = typeof valor === 'string' ? valor.trim() : '';
    if (!modelo) {
      return err(new ModeloBicicletaVacioError());
    }
    if (modelo.length > LONGITUD_MAXIMA_MODELO) {
      return err(
        new ModeloBicicletaDemasiadoLargoError(
          modelo.length,
          LONGITUD_MAXIMA_MODELO,
        ),
      );
    }
    return ok(new ModeloBicicleta({ valor: modelo }));
  }
}

import { err, ok, Result, ValueObject } from '@app/core';
import { LongitudInvalidaError } from '../errores';

interface LongitudProps {
  valor: number;
}

export class Longitud extends ValueObject<LongitudProps> {
  get valor(): number {
    return this.props.valor;
  }

  private constructor(props: LongitudProps) {
    super(props);
  }

  static crear(valor: number): Result<Longitud, LongitudInvalidaError> {
    if (!Number.isFinite(valor) || valor < -180 || valor > 180) {
      return err(new LongitudInvalidaError(valor));
    }
    return ok(new Longitud({ valor }));
  }
}

import { err, ok, Result, ValueObject } from '@app/core';
import { LatitudInvalidaError } from '../errores';

interface LatitudProps {
  valor: number;
}

export class Latitud extends ValueObject<LatitudProps> {
  get valor(): number {
    return this.props.valor;
  }

  private constructor(props: LatitudProps) {
    super(props);
  }

  static crear(valor: number): Result<Latitud, LatitudInvalidaError> {
    if (!Number.isFinite(valor) || valor < -90 || valor > 90) {
      return err(new LatitudInvalidaError(valor));
    }
    return ok(new Latitud({ valor }));
  }
}

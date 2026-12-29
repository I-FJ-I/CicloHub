import { err, ok, Result, UUID_V4, ValueObject } from '@app/core';
import { EstacionIdInvalidoError } from '../errores';

interface EstacionIdProps {
  valor: string;
}

export class EstacionId extends ValueObject<EstacionIdProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: EstacionIdProps) {
    super(props);
  }

  // Se guarda en minúsculas: el mismo id escrito de dos formas crearía dos
  // inscripciones distintas en json-server.
  static crear(valor: string): Result<EstacionId, EstacionIdInvalidoError> {
    if (typeof valor !== 'string' || !UUID_V4.test(valor)) {
      return err(new EstacionIdInvalidoError());
    }
    return ok(new EstacionId({ valor: valor.toLowerCase() }));
  }
}

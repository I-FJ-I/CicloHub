import { err, ok, Result, ValueObject } from '@app/core';
import { EstacionIdInvalidoError } from '../errores';

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface EstacionIdProps {
  valor: string;
}

// Identificador de una estación que llega desde fuera (p. ej. GET /estaciones/:id).
// Se valida aquí para no llegar nunca a UniqueEntityID.create, que lanza Error.
export class EstacionId extends ValueObject<EstacionIdProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: EstacionIdProps) {
    super(props);
  }

  static crear(valor: string): Result<EstacionId, EstacionIdInvalidoError> {
    if (typeof valor !== 'string' || !UUID_V4.test(valor)) {
      return err(new EstacionIdInvalidoError(valor));
    }
    return ok(new EstacionId({ valor: valor.toLowerCase() }));
  }
}

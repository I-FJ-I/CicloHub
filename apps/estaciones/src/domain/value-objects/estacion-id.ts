import { err, ok, Result, ValueObject, UUID_V4 } from '@app/core';
import { EstacionIdInvalidoError } from '../errores';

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

import { err, ok, Result, ValueObject } from '@app/core';
import { BicicletaIdInvalidoError } from '../errores';

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface BicicletaIdProps {
  valor: string;
}

// Identificador de una bicicleta que llega desde fuera (p. ej. GET /bicicletas/:id).
// Se valida aquí para no llegar nunca a UniqueEntityID.create, que lanza Error.
export class BicicletaId extends ValueObject<BicicletaIdProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: BicicletaIdProps) {
    super(props);
  }

  static crear(valor: string): Result<BicicletaId, BicicletaIdInvalidoError> {
    if (typeof valor !== 'string' || !UUID_V4.test(valor)) {
      return err(new BicicletaIdInvalidoError(valor));
    }
    return ok(new BicicletaId({ valor: valor.toLowerCase() }));
  }
}

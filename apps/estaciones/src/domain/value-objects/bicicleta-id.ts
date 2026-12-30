import { err, ok, Result, ValueObject, UUID_V4 } from '@app/core';
import { BicicletaIdInvalidoError } from '../errores';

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

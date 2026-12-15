import { err, ok, Result, ValueObject } from '@app/core';
import { GestorIdInvalidoError } from '../errores';

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface GestorIdProps {
  valor: string;
}

// Identificador del gestor (tenant). Se valida porque a partir de él se
// elige el esquema g_<gestorId> de PostgreSQL.
export class GestorId extends ValueObject<GestorIdProps> {
  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: GestorIdProps) {
    super(props);
  }

  static crear(valor: string): Result<GestorId, GestorIdInvalidoError> {
    if (typeof valor !== 'string' || !UUID_V4.test(valor)) {
      return err(new GestorIdInvalidoError(valor));
    }
    return ok(new GestorId({ valor: valor.toLowerCase() }));
  }
}

import { err, ok, Result, ValueObject } from '@app/core';
import { EstadoBicicletaInvalidoError } from '../errores';

// EN_TRANSITO llegará con la recogida y la entrega (DG-41)
const ESTADOS: readonly string[] = ['DISPONIBLE'];

interface EstadoBicicletaProps {
  valor: string;
}

export class EstadoBicicleta extends ValueObject<EstadoBicicletaProps> {
  static readonly DISPONIBLE = new EstadoBicicleta({ valor: 'DISPONIBLE' });

  get valor(): string {
    return this.props.valor;
  }

  private constructor(props: EstadoBicicletaProps) {
    super(props);
  }

  static crear(
    valor: string,
  ): Result<EstadoBicicleta, EstadoBicicletaInvalidoError> {
    if (!ESTADOS.includes(valor)) {
      return err(new EstadoBicicletaInvalidoError(valor));
    }
    return ok(new EstadoBicicleta({ valor }));
  }
}

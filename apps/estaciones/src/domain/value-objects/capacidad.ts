import { err, ok, Result, ValueObject } from '@app/core';
import { CapacidadInvalidaError } from '../errores';

interface CapacidadProps {
  valor: number;
}

// Número de anclajes de la estación
export class Capacidad extends ValueObject<CapacidadProps> {
  get valor(): number {
    return this.props.valor;
  }

  private constructor(props: CapacidadProps) {
    super(props);
  }

  static crear(valor: number): Result<Capacidad, CapacidadInvalidaError> {
    if (!Number.isInteger(valor) || valor <= 0) {
      return err(new CapacidadInvalidaError(valor));
    }
    return ok(new Capacidad({ valor }));
  }
}

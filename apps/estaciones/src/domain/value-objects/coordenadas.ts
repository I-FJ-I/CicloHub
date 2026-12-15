import { ok, Result, ValueObject } from '@app/core';
import { ErrorCoordenadas } from '../errores';
import { Latitud } from './latitud';
import { Longitud } from './longitud';

interface CoordenadasProps {
  latitud: Latitud;
  longitud: Longitud;
}

// VO compuesto de otros dos VO
export class Coordenadas extends ValueObject<CoordenadasProps> {
  get latitud(): Latitud {
    return this.props.latitud;
  }

  get longitud(): Longitud {
    return this.props.longitud;
  }

  get lat(): number {
    return this.props.latitud.valor;
  }

  get lon(): number {
    return this.props.longitud.valor;
  }

  private constructor(props: CoordenadasProps) {
    super(props);
  }

  static crear(
    lat: number,
    lon: number,
  ): Result<Coordenadas, ErrorCoordenadas> {
    const latitud = Latitud.crear(lat);
    if (!latitud.ok) {
      return latitud;
    }
    const longitud = Longitud.crear(lon);
    if (!longitud.ok) {
      return longitud;
    }
    return ok(
      new Coordenadas({ latitud: latitud.value, longitud: longitud.value }),
    );
  }

  // ValueObject.equals compara las props con shallowEqual, es decir, por
  // referencia; con VO anidados hay que delegar en su propio equals.
  override equals(otras?: Coordenadas): boolean {
    if (otras === null || otras === undefined) {
      return false;
    }
    return (
      this.latitud.equals(otras.latitud) && this.longitud.equals(otras.longitud)
    );
  }
}

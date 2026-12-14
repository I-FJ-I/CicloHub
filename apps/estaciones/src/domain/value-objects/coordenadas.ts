import { err, ok, Result, ValueObject } from '@app/core';
import { CoordenadasInvalidasError } from '../errores';

interface CoordenadasProps {
  lat: number;
  lon: number;
}

export class Coordenadas extends ValueObject<CoordenadasProps> {
  get lat(): number {
    return this.props.lat;
  }

  get lon(): number {
    return this.props.lon;
  }

  private constructor(props: CoordenadasProps) {
    super(props);
  }

  static crear(
    lat: number,
    lon: number,
  ): Result<Coordenadas, CoordenadasInvalidasError> {
    const latValida = Number.isFinite(lat) && lat >= -90 && lat <= 90;
    const lonValida = Number.isFinite(lon) && lon >= -180 && lon <= 180;
    if (!latValida || !lonValida) {
      return err(new CoordenadasInvalidasError(lat, lon));
    }
    return ok(new Coordenadas({ lat, lon }));
  }
}

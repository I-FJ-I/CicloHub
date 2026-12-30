import {
  BadRequestException,
  ConflictException,
  HttpException,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  CODIGO_BICICLETA_NO_ENCONTRADA,
  CODIGO_BICICLETA_REPETIDA,
  CODIGO_DISPONIBILIDAD_NO_CALCULADA,
  CODIGO_ESTACION_NO_ENCONTRADA,
  CODIGO_ESTACION_SIN_HUECOS,
  CODIGO_LIMITE_BICICLETAS,
  CODIGO_LIMITE_PLAN,
} from '@app/messaging-contracts';
import type { ErrorContrato } from '@app/messaging-contracts';

const NO_ENCONTRADOS: readonly string[] = [
  CODIGO_ESTACION_NO_ENCONTRADA,
  CODIGO_DISPONIBILIDAD_NO_CALCULADA,
  CODIGO_BICICLETA_NO_ENCONTRADA,
];

const CONFLICTOS: readonly string[] = [
  CODIGO_LIMITE_PLAN,
  CODIGO_BICICLETA_REPETIDA,
  CODIGO_LIMITE_BICICLETAS,
  CODIGO_ESTACION_SIN_HUECOS,
];

// Si estaciones no contesta devuelve 503
export const pedir = <T>(respuesta: Promise<T>): Promise<T> =>
  respuesta.catch(() => {
    throw new ServiceUnavailableException('estaciones no responde');
  });

// Traducción de los códigos de error de estaciones a HTTP. Los que no están en
// ninguna lista son datos no válidos: 400.
export const aExcepcionHttp = ({
  codigo,
  mensaje,
}: ErrorContrato): HttpException => {
  if (CONFLICTOS.includes(codigo)) return new ConflictException(mensaje);
  if (NO_ENCONTRADOS.includes(codigo)) return new NotFoundException(mensaje);
  return new BadRequestException(mensaje);
};

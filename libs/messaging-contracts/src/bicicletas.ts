import type { ErrorContrato, PlanContrato } from './estaciones';

// Mensajes de bicicletas. Los atiende el microservicio estaciones, así que sus
// patrones están en ESTACIONES_PATTERNS.

export const CODIGO_BICICLETA_NO_ENCONTRADA = 'BICICLETA_NO_ENCONTRADA';
export const CODIGO_BICICLETA_REPETIDA = 'CODIGO_BICICLETA_REPETIDO';
export const CODIGO_LIMITE_BICICLETAS = 'LIMITE_BICICLETAS_ALCANZADO';
export const CODIGO_ESTACION_SIN_HUECOS = 'ESTACION_SIN_HUECOS';

export interface DarDeAltaBicicletaComando {
  gestorId: string;
  plan: PlanContrato;
  codigo: string;
  modelo: string;
  estacionId: string;
}

// Bicicleta tal como viaja por Kafka (alta, listado y detalle)
export interface BicicletaContrato {
  id: string;
  gestorId: string;
  codigo: string;
  modelo: string;
  estado: string;
  estacionId: string;
  alta: string; // ISO 8601
}

export interface ListarBicicletasConsulta {
  gestorId: string;
  estacionId: string;
}

export interface ObtenerBicicletaConsulta {
  gestorId: string;
  id: string;
}

// La misma forma para el alta y el detalle
export type BicicletaRespuesta =
  | { ok: true; bicicleta: BicicletaContrato }
  | { ok: false; error: ErrorContrato };

export type ListarBicicletasRespuesta =
  | { ok: true; bicicletas: BicicletaContrato[] }
  | { ok: false; error: ErrorContrato };

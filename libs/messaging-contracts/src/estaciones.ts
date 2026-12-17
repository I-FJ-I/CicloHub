// Grupo de consumidores de Kafka del microservicio estaciones.
export const ESTACIONES_GRUPO = 'estaciones';

// Cada patrón es un topic de Kafka; la respuesta va a «<topic>.reply».
// scripts/crear-topics.mjs crea los topics a partir de esta lista.
// Los *.reply tienen 1 partición: solo admite una réplica de la pasarela
// (ver README, «Una sola réplica de la pasarela»).
export const ESTACIONES_PATTERNS = {
  HEALTH: 'estaciones.health',
  ALTA: 'estaciones.alta',
  LISTAR: 'estaciones.listar',
  OBTENER: 'estaciones.obtener',
} as const;

export const PLANES = ['BASICO', 'PREMIUM'] as const;
export type PlanContrato = (typeof PLANES)[number];

export const CODIGO_LIMITE_PLAN = 'LIMITE_PLAN_ALCANZADO';
export const CODIGO_ESTACION_NO_ENCONTRADA = 'ESTACION_NO_ENCONTRADA';

export interface DarDeAltaEstacionComando {
  gestorId: string;
  plan: PlanContrato;
  nombre: string;
  capacidad: number;
  lat: number;
  lon: number;
}

// Estación tal como viaja por Kafka (alta, listado y detalle)
export interface EstacionContrato {
  id: string;
  gestorId: string;
  nombre: string;
  capacidad: number;
  lat: number;
  lon: number;
}

export type EstacionCreada = EstacionContrato;

export interface ErrorContrato {
  codigo: string;
  mensaje: string;
}

export type AltaEstacionRespuesta =
  { ok: true; estacion: EstacionCreada } | { ok: false; error: ErrorContrato };

// ---- Consultas (petición-respuesta, solo lectura) ----
// gestorId viaja en la consulta hasta que la pasarela lo saque del JWT.

export interface ListarEstacionesConsulta {
  gestorId: string;
}

export type ListarEstacionesRespuesta =
  | { ok: true; estaciones: EstacionContrato[] }
  | { ok: false; error: ErrorContrato };

export interface ObtenerEstacionConsulta {
  gestorId: string;
  id: string;
}

export type ObtenerEstacionRespuesta =
  | { ok: true; estacion: EstacionContrato }
  | { ok: false; error: ErrorContrato };

export interface EstadoSalud {
  status: 'UP';
  servicio: string;
}

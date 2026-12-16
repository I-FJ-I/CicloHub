// Grupo de consumidores de Kafka del microservicio estaciones.
export const ESTACIONES_GRUPO = 'estaciones';

// Cada patrón es un topic de Kafka; la respuesta va a «<topic>.reply».
// scripts/crear-topics.mjs crea los topics a partir de esta lista.
// Los *.reply tienen 1 partición: solo admite una réplica de la pasarela
// (ver README, «Una sola réplica de la pasarela»).
export const ESTACIONES_PATTERNS = {
  HEALTH: 'estaciones.health',
  ALTA: 'estaciones.alta',
} as const;

export const PLANES = ['BASICO', 'PREMIUM'] as const;
export type PlanContrato = (typeof PLANES)[number];

export const CODIGO_LIMITE_PLAN = 'LIMITE_PLAN_ALCANZADO';

export interface AltaEstacionPeticion {
  gestorId: string;
  plan: PlanContrato;
  nombre: string;
  capacidad: number;
  lat: number;
  lon: number;
}

export interface EstacionCreada {
  id: string;
  gestorId: string;
  nombre: string;
  capacidad: number;
  lat: number;
  lon: number;
}

export interface ErrorContrato {
  codigo: string;
  mensaje: string;
}

export type AltaEstacionRespuesta =
  { ok: true; estacion: EstacionCreada } | { ok: false; error: ErrorContrato };

export interface EstadoSalud {
  status: 'UP';
  servicio: string;
}

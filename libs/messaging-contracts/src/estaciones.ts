export const ESTACIONES_QUEUE = 'estaciones';

export const ESTACIONES_PATTERNS = {
  HEALTH: 'estaciones.health',
} as const;

export interface EstadoSalud {
  status: 'UP';
  servicio: string;
}

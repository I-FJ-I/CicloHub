import type { Estacion } from '../aggregates/estacion';

// Disponibilidad tal como la mantiene el proyector (modelo de lectura)
export interface Disponibilidad {
  bicis: number;
  libres: number;
  estado: string;
}

// Puerto de salida: lee el modelo de lectura. null si aún no está calculado.
export abstract class DisponibilidadLectura {
  abstract obtener(estacion: Estacion): Promise<Disponibilidad | null>;
}

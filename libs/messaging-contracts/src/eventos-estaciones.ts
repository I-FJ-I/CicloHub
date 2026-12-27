// Eventos de integración que publica estaciones.
// En pasado, con instante y sin respuesta: no llevan topic *.reply.
export const ESTACIONES_EVENTOS = {
  ESTACION_ALTA: 'estaciones.estacion.alta',
  BICICLETA_ALTA: 'estaciones.bicicleta.alta',
} as const;

export interface EstacionAltaEvento {
  eventoId: string;
  ocurridoEn: string;
  estacionId: string;
  gestorId: string;
  capacidad: number;
}

export interface BicicletaAltaEvento {
  eventoId: string;
  ocurridoEn: string;
  gestorId: string;
  bicicletaId: string;
  estacionId: string;
  codigo: string;
}

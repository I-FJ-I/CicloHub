export interface DisponibilidadInicial {
  gestorId: string;
  estacionId: string;
  capacidad: number;
}

// Modelo de lectura: no hay agregados ni VO; los datos ya los validó estaciones.
export abstract class DisponibilidadRepository {
  abstract inicializar(datos: DisponibilidadInicial): Promise<void>;
}

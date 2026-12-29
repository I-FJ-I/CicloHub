// Modelo de lectura: los datos son de la app estaciones y aquí solo se muestran.
export interface Estacion {
  id: string;
  nombre: string;
  capacidad: number;
}

export interface Disponibilidad {
  bicis: number;
  libres: number;
}

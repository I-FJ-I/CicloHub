import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

// El orden de las coordenadas es [longitud, latitud]
export interface Ubicacion {
  type: 'Point';
  coordinates: [number, number];
}

// Modelo de persistencia, separado del agregado. Sin `schema`: la tabla vive
// en el esquema de cada gestor y se elige con `SET LOCAL search_path`.
@Entity({ name: 'estaciones' })
export class EstacionEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'integer' })
  capacidad: number;

  @Index({ spatial: true })
  @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326 })
  ubicacion: Ubicacion;

  @Column({ type: 'timestamptz' })
  alta: Date;
}

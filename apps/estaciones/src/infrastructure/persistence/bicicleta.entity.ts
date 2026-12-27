import { Column, Entity, PrimaryColumn } from 'typeorm';

// Modelo de persistencia, separado del agregado. Sin `schema`: la tabla vive
// en el esquema de cada gestor (ver EsquemaGestor).
@Entity({ name: 'bicicletas' })
export class BicicletaEntity {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  codigo: string;

  @Column({ type: 'varchar', length: 100 })
  modelo: string;

  @Column({ type: 'varchar', length: 20 })
  estado: string;

  // NULL queda reservado para las bicicletas en tránsito
  @Column({ name: 'estacion_id', type: 'uuid', nullable: true })
  estacionId: string | null;

  @Column({ type: 'timestamptz' })
  alta: Date;
}

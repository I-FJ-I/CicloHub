import { DomainError, Result } from '@app/core';
import { Bicicleta } from '../../domain/aggregates/bicicleta';
import { CodigoBicicleta } from '../../domain/value-objects/codigo-bicicleta';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { EstadoBicicleta } from '../../domain/value-objects/estado-bicicleta';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { ModeloBicicleta } from '../../domain/value-objects/modelo-bicicleta';
import { BicicletaEntity } from './bicicleta.entity';

// Lo que hay en la BD se validó al guardarlo: en caso de fallo, es de infraestructura
const valido = <T>(resultado: Result<T, DomainError>, campo: string): T => {
  if (!resultado.ok) {
    throw new Error(
      `Bicicleta corrupta en la base de datos (${campo}): ${resultado.error.mensaje}`,
    );
  }
  return resultado.value;
};

// La entidad no guarda el gestorId, el repositorio lo aporta al reconstruir
export const BicicletaMapper = {
  toPersistence(bicicleta: Bicicleta): BicicletaEntity {
    const entity = new BicicletaEntity();
    entity.id = bicicleta.id.id;
    entity.codigo = bicicleta.codigo.valor;
    entity.modelo = bicicleta.modelo.valor;
    entity.estado = bicicleta.estado.valor;
    entity.estacionId = bicicleta.estacionId.valor;
    entity.alta = bicicleta.alta;
    return entity;
  },

  fromPersistence(entity: BicicletaEntity, gestorId: GestorId): Bicicleta {
    return Bicicleta.reconstruir(entity.id, {
      gestorId,
      codigo: valido(CodigoBicicleta.crear(entity.codigo), 'código'),
      modelo: valido(ModeloBicicleta.crear(entity.modelo), 'modelo'),
      estado: valido(EstadoBicicleta.crear(entity.estado), 'estado'),
      estacionId: valido(EstacionId.crear(entity.estacionId ?? ''), 'estación'),
      alta: entity.alta,
    });
  },
};

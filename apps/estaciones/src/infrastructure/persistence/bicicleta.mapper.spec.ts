import { Bicicleta } from '../../domain/aggregates/bicicleta';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { BicicletaEntity } from './bicicleta.entity';
import { BicicletaMapper } from './bicicleta.mapper';

const GESTOR = '3f1c2a4b-5d6e-4f70-8a9b-0c1d2e3f4a5b';
const ESTACION = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

const gestorId = (): GestorId => {
  const r = GestorId.crear(GESTOR);
  if (!r.ok) throw new Error('gestor de prueba inválido');
  return r.value;
};

const bicicleta = (): Bicicleta => {
  const r = Bicicleta.crear({
    gestorId: GESTOR,
    codigo: 'MU-001',
    modelo: 'Urbana 3',
    estacionId: ESTACION,
  });
  if (!r.ok) throw new Error('bicicleta de prueba inválida');
  return r.value;
};

describe('BicicletaMapper', () => {
  it('toPersistence copia todos los campos', () => {
    const original = bicicleta();

    expect(BicicletaMapper.toPersistence(original)).toEqual({
      id: original.id.id,
      codigo: 'MU-001',
      modelo: 'Urbana 3',
      estado: 'DISPONIBLE',
      estacionId: ESTACION,
      alta: original.alta,
    });
  });

  it('fromPersistence reconstruye el agregado sin eventos', () => {
    const original = bicicleta();

    const copia = BicicletaMapper.fromPersistence(
      BicicletaMapper.toPersistence(original),
      gestorId(),
    );

    expect(copia.id.id).toBe(original.id.id);
    expect(copia.gestorId.valor).toBe(GESTOR);
    expect(copia.codigo.equals(original.codigo)).toBe(true);
    expect(copia.modelo.equals(original.modelo)).toBe(true);
    expect(copia.estado.equals(original.estado)).toBe(true);
    expect(copia.estacionId.equals(original.estacionId)).toBe(true);
    expect(copia.alta).toBe(original.alta);
    expect(copia.pullDomainEvents()).toHaveLength(0);
  });

  it.each<[string, Partial<BicicletaEntity>]>([
    ['código', { codigo: 'MU 001' }],
    ['modelo', { modelo: '' }],
    ['estado', { estado: 'ROTA' }],
    ['estación', { estacionId: null }],
  ])('una fila con %s no válido lanza un error', (campo, cambios) => {
    const entity = Object.assign(
      BicicletaMapper.toPersistence(bicicleta()),
      cambios,
    );

    expect(() => BicicletaMapper.fromPersistence(entity, gestorId())).toThrow(
      `Bicicleta corrupta en la base de datos (${campo})`,
    );
  });
});

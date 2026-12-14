import { UniqueEntityID } from './unique-entity-id';

describe('UniqueEntityID', () => {
  it('genera un UUID v4 cuando no se le pasa ninguno', () => {
    const id = UniqueEntityID.create();

    expect(() => UniqueEntityID.create(id.id)).not.toThrow();
  });

  it('rechaza un identificador que no es UUID v4', () => {
    expect(() => UniqueEntityID.create('no-es-un-uuid')).toThrow();
  });

  it('dos ids con el mismo valor son iguales', () => {
    const a = UniqueEntityID.create();

    expect(UniqueEntityID.create(a.id).equals(a)).toBe(true);
  });
});

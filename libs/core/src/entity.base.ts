import { UniqueEntityID } from './unique-entity-id';

export abstract class Entity {
  readonly id: UniqueEntityID;

  protected constructor(id?: UniqueEntityID) {
    this.id = id || UniqueEntityID.create();
  }

  public equals(object?: Entity): boolean {
    if (object == null) {
      return false;
    }
    if (this === object) {
      return true;
    }

    return this.id.equals(object.id);
  }
}

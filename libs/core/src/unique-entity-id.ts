import { randomUUID } from 'node:crypto';

export const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class UniqueEntityID {
  readonly id: string;
  private constructor(plainId?: string) {
    if (plainId) this.id = plainId;
    else this.id = randomUUID();
  }
  equals(other: UniqueEntityID) {
    return this.id === other.id;
  }
  static create(plainId?: string): UniqueEntityID {
    if (plainId && !UUID_V4.test(plainId))
      throw Error(`Invalid UUID v4: ${plainId}`);
    return new UniqueEntityID(plainId);
  }
}

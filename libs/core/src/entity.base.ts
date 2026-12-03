import { v4 as uuidv4, validate } from 'uuid';

class UniqueEntityID {
    readonly id: string;
    private constructor(plainId?: string) {
        if (plainId)
            this.id = plainId;
        else
            this.id = uuidv4();
    }
    equals(other: UniqueEntityID) {
        return this.id === other.id;
    }
    static create(plainId?: string): UniqueEntityID {
        if (plainId && !validate(plainId))
            throw Error("Invalid UUID v4: " + plainId);
        return new UniqueEntityID(plainId);
    }
}

export abstract class Entity {
    readonly id: UniqueEntityID

    protected constructor(id?: UniqueEntityID) {
        this.id = id ? id : UniqueEntityID.create();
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
import { AggregateRoot, ok, Result, UniqueEntityID } from '@app/core';
import { ErrorCrearBicicleta } from '../errores';
import { BicicletaDadaDeAltaEvent } from '../events/bicicleta-dada-de-alta.event';
import { CodigoBicicleta } from '../value-objects/codigo-bicicleta';
import { EstacionId } from '../value-objects/estacion-id';
import { EstadoBicicleta } from '../value-objects/estado-bicicleta';
import { GestorId } from '../value-objects/gestor-id';
import { ModeloBicicleta } from '../value-objects/modelo-bicicleta';

// Datos de entrada en primitivos: llegan así desde fuera del dominio
export interface DatosBicicleta {
  gestorId: string;
  codigo: string;
  modelo: string;
  estacionId: string;
}

interface PropsBicicleta {
  gestorId: GestorId;
  codigo: CodigoBicicleta;
  modelo: ModeloBicicleta;
  estado: EstadoBicicleta;
  estacionId: EstacionId;
  alta: Date;
}

export class Bicicleta extends AggregateRoot {
  private constructor(
    private readonly props: PropsBicicleta,
    id?: UniqueEntityID,
  ) {
    super(id);
  }

  get gestorId(): GestorId {
    return this.props.gestorId;
  }

  get codigo(): CodigoBicicleta {
    return this.props.codigo;
  }

  get modelo(): ModeloBicicleta {
    return this.props.modelo;
  }

  get estado(): EstadoBicicleta {
    return this.props.estado;
  }

  // La estación es otro agregado: se referencia por su identificador
  get estacionId(): EstacionId {
    return this.props.estacionId;
  }

  get alta(): Date {
    return this.props.alta;
  }

  // Alta de una bicicleta nueva: queda disponible en su estación. Las reglas que
  // dependen de otras bicicletas están en comprobarAltaBicicleta.
  static crear(datos: DatosBicicleta): Result<Bicicleta, ErrorCrearBicicleta> {
    const gestorId = GestorId.crear(datos.gestorId);
    if (!gestorId.ok) {
      return gestorId;
    }
    const codigo = CodigoBicicleta.crear(datos.codigo);
    if (!codigo.ok) {
      return codigo;
    }
    const modelo = ModeloBicicleta.crear(datos.modelo);
    if (!modelo.ok) {
      return modelo;
    }
    const estacionId = EstacionId.crear(datos.estacionId);
    if (!estacionId.ok) {
      return estacionId;
    }

    const bicicleta = new Bicicleta({
      gestorId: gestorId.value,
      codigo: codigo.value,
      modelo: modelo.value,
      estado: EstadoBicicleta.DISPONIBLE,
      estacionId: estacionId.value,
      alta: new Date(),
    });
    bicicleta.addDomainEvent(
      new BicicletaDadaDeAltaEvent(
        bicicleta.id.id,
        bicicleta.gestorId.valor,
        bicicleta.estacionId.valor,
        bicicleta.codigo.valor,
      ),
    );
    return ok(bicicleta);
  }

  // Reconstrucción desde la persistencia: los VO ya están validados y no se
  // vuelve a emitir el evento.
  static reconstruir(id: string, props: PropsBicicleta): Bicicleta {
    return new Bicicleta(props, UniqueEntityID.create(id));
  }
}

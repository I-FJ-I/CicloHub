import { Injectable } from '@nestjs/common';
import { err, ok, Result } from '@app/core';
import { Bicicleta } from '../../domain/aggregates/bicicleta';
import {
  BicicletaNoEncontradaError,
  ErrorAltaBicicleta,
  ErrorObtenerBicicleta,
  ErrorObtenerEstacion,
} from '../../domain/errores';
import {
  AltaBicicletaCmd,
  IServicioBicicletas,
  ListarBicicletasQry,
  ObtenerBicicletaQry,
} from '../../domain/ports/servicio-bicicletas.port';
import { IServicioEstaciones } from '../../domain/ports/servicio-estaciones.port';
import { BicicletaRepository } from '../../domain/repositories/bicicleta.repository';
import { BicicletaId } from '../../domain/value-objects/bicicleta-id';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { GestorId } from '../../domain/value-objects/gestor-id';
import { PublicadorEventos } from './publicador-eventos';

@Injectable()
export class BicicletasService implements IServicioBicicletas {
  constructor(
    private readonly repositorio: BicicletaRepository,
    private readonly estaciones: IServicioEstaciones,
    private readonly publicador: PublicadorEventos,
  ) {}

  async altaBicicleta(
    cmd: AltaBicicletaCmd,
  ): Promise<Result<Bicicleta, ErrorAltaBicicleta>> {
    const bicicleta = Bicicleta.crear(cmd);
    if (!bicicleta.ok) {
      return bicicleta;
    }

    const alta = await this.repositorio.registrarAlta(
      bicicleta.value,
      cmd.plan,
    );
    if (!alta.ok) {
      return alta;
    }

    await this.publicador.publicar(bicicleta.value);
    return ok(bicicleta.value);
  }

  // Busca antes la estación: si no existe o es de otro gestor devuelve error.
  async listarPorEstacion(
    qry: ListarBicicletasQry,
  ): Promise<Result<Bicicleta[], ErrorObtenerEstacion>> {
    const estacionId = EstacionId.crear(qry.estacionId);
    if (!estacionId.ok) {
      return estacionId;
    }
    const estacion = await this.estaciones.obtenerEstacion({
      gestorId: qry.gestorId,
      id: estacionId.value.valor,
    });
    if (!estacion.ok) {
      return estacion;
    }
    return ok(
      await this.repositorio.listarPorEstacion(
        estacion.value.gestorId,
        estacionId.value,
      ),
    );
  }

  async obtenerBicicleta(
    qry: ObtenerBicicletaQry,
  ): Promise<Result<Bicicleta, ErrorObtenerBicicleta>> {
    const gestorId = GestorId.crear(qry.gestorId);
    if (!gestorId.ok) {
      return gestorId;
    }
    const id = BicicletaId.crear(qry.id);
    if (!id.ok) {
      return id;
    }

    const bicicleta = await this.repositorio.buscarPorId(
      gestorId.value,
      id.value,
    );
    if (bicicleta === null) {
      return err(new BicicletaNoEncontradaError(id.value.valor));
    }
    return ok(bicicleta);
  }
}

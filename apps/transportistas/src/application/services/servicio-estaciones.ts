import { Injectable } from '@nestjs/common';
import { err, ok, Result } from '@app/core';
import AsyncLock from 'async-lock';
import {
  DisponibilidadNoCalculadaError,
  type EstacionIdInvalidoError,
  type EstacionNoEncontradaError,
  type PasarelaNoDisponibleError,
} from '../../domain/errores';
import type { Disponibilidad, Estacion } from '../../domain/estacion';
import { EstacionesPort } from '../../domain/ports/estaciones.port';
import { InscripcionesRepository } from '../../domain/repositories/inscripciones.repository';
import { EstacionId } from '../../domain/value-objects/estacion-id';

export interface EstacionListada extends Estacion {
  inscrita: boolean;
}

// Estación en la que está inscrita el transportista
export type EstacionTransportistas =
  | ({ estado: 'calculada'; id: string; nombre: string } & Disponibilidad)
  | { estado: 'sin-calcular'; id: string; nombre: string }
  | { estado: 'no-consultable'; id: string; nombre: string }
  | { estado: 'no-disponible'; id: string };

export type ErrorInscribir =
  | EstacionIdInvalidoError
  | EstacionNoEncontradaError
  | PasarelaNoDisponibleError;

@Injectable()
export class EstacionesService {
  private readonly cerrojo = new AsyncLock();

  constructor(
    private readonly estaciones: EstacionesPort,
    private readonly inscripciones: InscripcionesRepository,
  ) {}

  async listar(
    transportistaId: number,
    nombre?: string,
  ): Promise<Result<EstacionListada[], PasarelaNoDisponibleError>> {
    const [estaciones, inscritas] = await Promise.all([
      this.estaciones.listar(nombre),
      this.inscripciones.listarEstaciones(transportistaId),
    ]);
    if (!estaciones.ok) return estaciones;

    const idsInscritas = new Set(inscritas.map((id) => id.valor));
    return ok(
      estaciones.value.map((estacion) => ({
        ...estacion,
        inscrita: idsInscritas.has(estacion.id),
      })),
    );
  }

  async estacionesTransportista(
    transportistaId: number,
  ): Promise<Result<EstacionTransportistas[], PasarelaNoDisponibleError>> {
    const [estaciones, inscritas] = await Promise.all([
      this.estaciones.listar(),
      this.inscripciones.listarEstaciones(transportistaId),
    ]);

    if (!estaciones.ok) return estaciones;

    const nombres = new Map(estaciones.value.map((e) => [e.id, e.nombre]));
    return ok(
      await Promise.all(
        inscritas.map((id) => this.estadoDe(id, nombres.get(id.valor))),
      ),
    );
  }

  // Si ya estaba inscrito no hace nada: repetirlo no falla ni duplica.
  async inscribir(
    transportistaId: number,
    estacionId: string,
  ): Promise<Result<void, ErrorInscribir>> {
    const id = EstacionId.crear(estacionId);
    if (!id.ok) return id;

    const estacion = await this.estaciones.obtener(id.value);
    if (!estacion.ok) return err(estacion.error);

    await this.enCerrojo(transportistaId, id.value, async () => {
      if (await this.inscripciones.existe(transportistaId, id.value)) return;
      await this.inscripciones.guardar(transportistaId, id.value);
    });
    return ok(undefined);
  }

  // No comprueba que la estación exista: hay que poder dejar una que ya no está.
  async desinscribir(
    transportistaId: number,
    estacionId: string,
  ): Promise<Result<void, EstacionIdInvalidoError>> {
    const id = EstacionId.crear(estacionId);
    if (!id.ok) return id;

    await this.enCerrojo(transportistaId, id.value, () =>
      this.inscripciones.eliminar(transportistaId, id.value),
    );
    return ok(undefined);
  }

  private async estadoDe(
    id: EstacionId,
    nombre?: string,
  ): Promise<EstacionTransportistas> {
    if (nombre === undefined) return { estado: 'no-disponible', id: id.valor };

    const estacion = { id: id.valor, nombre };
    const disponibilidad = await this.estaciones.disponibilidad(id);
    if (disponibilidad.ok) {
      return { estado: 'calculada', ...estacion, ...disponibilidad.value };
    }
    return disponibilidad.error instanceof DisponibilidadNoCalculadaError
      ? { estado: 'sin-calcular', ...estacion }
      : { estado: 'no-consultable', ...estacion };
  }

  // Un cerrojo por transportista y estación.
  private enCerrojo(
    transportistaId: number,
    estacionId: EstacionId,
    tarea: () => Promise<void>,
  ): Promise<void> {
    return this.cerrojo.acquire(
      `${transportistaId}:${estacionId.valor}`,
      tarea,
    );
  }
}

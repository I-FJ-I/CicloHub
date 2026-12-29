import { HttpService } from '@nestjs/axios';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { err, ok, Result } from '@app/core';
import { isAxiosError } from 'axios';
import { firstValueFrom } from 'rxjs';
import {
  DisponibilidadNoCalculadaError,
  EstacionNoEncontradaError,
  PasarelaNoDisponibleError,
} from '../../domain/errores';
import type { Disponibilidad, Estacion } from '../../domain/estacion';
import { EstacionesPort } from '../../domain/ports/estaciones.port';
import type { EstacionId } from '../../domain/value-objects/estacion-id';
import { CONFIGURACION } from '../config/configuracion';
import type { Configuracion } from '../config/configuracion';

// Adaptador del puerto EstacionesPort contra la API de la pasarela.
@Injectable()
export class EstacionesHttpAdapter extends EstacionesPort {
  private readonly logger = new Logger(EstacionesHttpAdapter.name);

  constructor(
    private readonly http: HttpService,
    @Inject(CONFIGURACION) private readonly config: Configuracion,
  ) {
    super();
  }

  async listar(
    nombre = '',
  ): Promise<Result<Estacion[], PasarelaNoDisponibleError>> {
    try {
      const estaciones = await this.pedir<Estacion[]>('');
      return ok(
        this.filtrarPorNombre(
          estaciones.map((e) => this.toEstacion(e)),
          nombre,
        ),
      );
    } catch (error) {
      return err(this.noDisponible(error));
    }
  }

  async obtener(
    id: EstacionId,
  ): Promise<
    Result<Estacion, EstacionNoEncontradaError | PasarelaNoDisponibleError>
  > {
    try {
      return ok(this.toEstacion(await this.pedir<Estacion>(`/${id.valor}`)));
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404)
        return err(new EstacionNoEncontradaError());
      return err(this.noDisponible(error));
    }
  }

  async disponibilidad(
    id: EstacionId,
  ): Promise<
    Result<
      Disponibilidad,
      DisponibilidadNoCalculadaError | PasarelaNoDisponibleError
    >
  > {
    try {
      const { bicis, libres } = await this.pedir<Disponibilidad>(
        `/${id.valor}/disponibilidad`,
      );
      return ok({ bicis, libres });
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) {
        return err(new DisponibilidadNoCalculadaError());
      }
      return err(this.noDisponible(error));
    }
  }

  private async pedir<T>(ruta: string): Promise<T> {
    const respuesta = await firstValueFrom(
      this.http.get<T>(`${this.config.pasarelaUrl}/estaciones${ruta}`, {
        params: { gestorId: this.config.gestorId },
      }),
    );
    return respuesta.data;
  }

  // Cualquier otro fallo (503, tiempo agotado o sin conexión) es lo mismo para
  // quien usa la app. El motivo queda en el log.
  private noDisponible(error: unknown): PasarelaNoDisponibleError {
    const motivo = error instanceof Error ? error.message : 'desconocido';
    this.logger.warn(`La pasarela no ha respondido bien: ${motivo}`);
    return new PasarelaNoDisponibleError();
  }

  private toEstacion({ id, nombre, capacidad }: Estacion): Estacion {
    return { id, nombre, capacidad };
  }

  private filtrarPorNombre(estaciones: Estacion[], nombre: string): Estacion[] {
    const buscado = this.normalizar(nombre);
    return estaciones.filter((e) =>
      this.normalizar(e.nombre).includes(buscado),
    );
  }

  // Normaliza el nombre en formato NFD.
  private normalizar(texto: string): string {
    return texto
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim();
  }
}

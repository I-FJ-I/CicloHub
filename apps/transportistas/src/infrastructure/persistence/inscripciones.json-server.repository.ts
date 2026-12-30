import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import type { AxiosResponse } from 'axios';
import { firstValueFrom, Observable } from 'rxjs';
import { InscripcionesRepository } from '../../domain/repositories/inscripciones.repository';
import { EstacionId } from '../../domain/value-objects/estacion-id';
import { CONFIGURACION } from '../config/configuracion';
import type { Configuracion } from '../config/configuracion';

// Entidad almacenada en json-server.
interface FilaInscripcion {
  id: number;
  transportistaId: number;
  estacionId: string;
}

// Adaptador del puerto InscripcionesRepository contra json-server.
@Injectable()
export class InscripcionesJsonServerRepository extends InscripcionesRepository {
  constructor(
    private readonly http: HttpService,
    @Inject(CONFIGURACION) private readonly config: Configuracion,
  ) {
    super();
  }

  private get url(): string {
    return `${this.config.datosUrl}/inscripciones`;
  }

  async listarEstaciones(transportistaId: number): Promise<EstacionId[]> {
    const filas = await this.buscar({ transportistaId });
    return filas.map((fila) => this.toEstacionId(fila));
  }

  async existe(
    transportistaId: number,
    estacionId: EstacionId,
  ): Promise<boolean> {
    const filas = await this.buscar({
      transportistaId,
      estacionId: estacionId.valor,
    });
    return filas.length > 0;
  }

  async guardar(
    transportistaId: number,
    estacionId: EstacionId,
  ): Promise<void> {
    await this.llamar(
      this.http.post<FilaInscripcion>(this.url, {
        transportistaId,
        estacionId: estacionId.valor,
      }),
    );
  }

  async eliminar(
    transportistaId: number,
    estacionId: EstacionId,
  ): Promise<void> {
    const filas = await this.buscar({
      transportistaId,
      estacionId: estacionId.valor,
    });
    await Promise.all(
      filas.map((fila) =>
        this.llamar(this.http.delete(`${this.url}/${fila.id}`)),
      ),
    );
  }

  private buscar(
    params: Partial<Omit<FilaInscripcion, 'id'>>,
  ): Promise<FilaInscripcion[]> {
    return this.llamar(this.http.get<FilaInscripcion[]>(this.url, { params }));
  }

  private async llamar<T>(peticion: Observable<AxiosResponse<T>>): Promise<T> {
    try {
      const respuesta = await firstValueFrom(peticion);
      return respuesta.data;
    } catch (error) {
      const motivo = error instanceof Error ? error.message : 'desconocido';
      throw new Error(`No se pudo usar json-server: ${motivo}`);
    }
  }

  private toEstacionId(fila: FilaInscripcion): EstacionId {
    const estacionId = EstacionId.crear(fila.estacionId);
    if (!estacionId.ok) {
      throw new Error(`La inscripción ${fila.id} guardada no es válida`);
    }
    return estacionId.value;
  }
}

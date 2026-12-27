import { HttpService } from '@nestjs/axios';
import { Inject, Injectable } from '@nestjs/common';
import { firstValueFrom, Observable } from 'rxjs';
import type { AxiosResponse } from 'axios';
import { TransportistasRepository } from '../../domain/repositories/transportistas.repository';
import { NuevoTransportista, Transportista } from '../../domain/transportista';
import { Email } from '../../domain/value-objects/email';
import { NombreTransportista } from '../../domain/value-objects/nombre-transportista';
import { CONFIGURACION } from '../config/configuracion';
import type { Configuracion } from '../config/configuracion';

// Entidad almacenada en json-server.
interface FilaTransportista {
  id: number;
  nombre: string;
  email: string;
  hashContrasena: string;
}

// Adaptador del puerto TransportistasRepository contra json-server.
@Injectable()
export class TransportistasJsonServerRepository extends TransportistasRepository {
  constructor(
    private readonly http: HttpService,
    @Inject(CONFIGURACION) private readonly config: Configuracion,
  ) {
    super();
  }

  private get url(): string {
    return `${this.config.datosUrl}/transportistas`;
  }

  async buscarPorEmail(email: Email): Promise<Transportista | null> {
    const filas = await this.llamar(
      this.http.get<FilaTransportista[]>(this.url, {
        params: { email: email.valor },
      }),
    );
    return filas.length > 0 ? this.toEntity(filas[0]) : null;
  }

  async guardar(transportista: NuevoTransportista): Promise<Transportista> {
    const fila = await this.llamar(
      this.http.post<FilaTransportista>(this.url, {
        nombre: transportista.nombre.valor,
        email: transportista.email.valor,
        hashContrasena: transportista.hashContrasena,
      }),
    );
    return this.toEntity(fila);
  }

  // Realiza la petición al json-server. Transforma el Observable de
  // HttpService a un Promise con su primer y único valor.
  private async llamar<T>(peticion: Observable<AxiosResponse<T>>): Promise<T> {
    try {
      const respuesta = await firstValueFrom(peticion);
      return respuesta.data;
    } catch (error) {
      // Se lanza sin el error original de Axios, que contiene la petición
      // completa y por lo tanto, el hash de la contraseña.
      const motivo = error instanceof Error ? error.message : 'desconocido';
      throw new Error(`No se pudo usar json-server: ${motivo}`);
    }
  }

  // Transforma la entidad devuelta por json-server a la entidad de
  // dominio de la aplicación.
  private toEntity(fila: FilaTransportista): Transportista {
    const nombre = NombreTransportista.crear(fila.nombre);
    const email = Email.crear(fila.email);
    if (!nombre.ok || !email.ok) {
      throw new Error(`El transportista ${fila.id} guardado no es válido`);
    }
    return {
      id: fila.id,
      nombre: nombre.value,
      email: email.value,
      hashContrasena: fila.hashContrasena,
    };
  }
}

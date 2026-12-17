import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type { DomainError } from '@app/core';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import type {
  EstadoSalud,
  DarDeAltaEstacionComando,
  AltaEstacionRespuesta,
  EstacionContrato,
  ErrorContrato,
  ListarEstacionesConsulta,
  ListarEstacionesRespuesta,
  ObtenerEstacionConsulta,
  ObtenerEstacionRespuesta,
} from '@app/messaging-contracts';

import type { Estacion } from '../../domain/aggregates/estacion';
import { IServicioEstaciones } from '../../domain/ports/servicio-estaciones.port';

// Traducciones del dominio al contrato que viaja por Kafka
const aContrato = (estacion: Estacion): EstacionContrato => ({
  id: estacion.id.id,
  gestorId: estacion.gestorId.valor,
  nombre: estacion.nombre.valor,
  capacidad: estacion.capacidad.valor,
  lat: estacion.coordenadas.lat,
  lon: estacion.coordenadas.lon,
});

const aErrorContrato = ({ codigo, mensaje }: DomainError): ErrorContrato => ({
  codigo,
  mensaje,
});

@Controller()
export class EstacionesController {
  constructor(private readonly servicioEstaciones: IServicioEstaciones) {}

  @MessagePattern(ESTACIONES_PATTERNS.HEALTH)
  health(): EstadoSalud {
    return { status: 'UP', servicio: 'estaciones' };
  }

  @MessagePattern(ESTACIONES_PATTERNS.ALTA)
  async alta(
    @Payload() peticion: DarDeAltaEstacionComando,
  ): Promise<AltaEstacionRespuesta> {
    const resultado = await this.servicioEstaciones.altaEstacion(peticion);

    if (!resultado.ok) {
      return { ok: false, error: aErrorContrato(resultado.error) };
    }
    return { ok: true, estacion: aContrato(resultado.value) };
  }

  @MessagePattern(ESTACIONES_PATTERNS.LISTAR)
  async listar(
    @Payload() consulta: ListarEstacionesConsulta,
  ): Promise<ListarEstacionesRespuesta> {
    const resultado = await this.servicioEstaciones.listarEstaciones(consulta);

    if (!resultado.ok) {
      return { ok: false, error: aErrorContrato(resultado.error) };
    }
    return { ok: true, estaciones: resultado.value.map(aContrato) };
  }

  @MessagePattern(ESTACIONES_PATTERNS.OBTENER)
  async obtener(
    @Payload() consulta: ObtenerEstacionConsulta,
  ): Promise<ObtenerEstacionRespuesta> {
    const resultado = await this.servicioEstaciones.obtenerEstacion(consulta);

    if (!resultado.ok) {
      return { ok: false, error: aErrorContrato(resultado.error) };
    }
    return { ok: true, estacion: aContrato(resultado.value) };
  }
}

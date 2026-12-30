import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import type { DomainError, Result } from '@app/core';
import { ESTACIONES_PATTERNS } from '@app/messaging-contracts';
import type {
  BicicletaContrato,
  BicicletaRespuesta,
  DarDeAltaBicicletaComando,
  ErrorContrato,
  ListarBicicletasConsulta,
  ListarBicicletasRespuesta,
  ObtenerBicicletaConsulta,
} from '@app/messaging-contracts';
import type { Bicicleta } from '../../domain/aggregates/bicicleta';
import { IServicioBicicletas } from '../../domain/ports/servicio-bicicletas.port';

// Traducciones del dominio al contrato que viaja por Kafka
const aContrato = (bicicleta: Bicicleta): BicicletaContrato => ({
  id: bicicleta.id.id,
  gestorId: bicicleta.gestorId.valor,
  codigo: bicicleta.codigo.valor,
  modelo: bicicleta.modelo.valor,
  estado: bicicleta.estado.valor,
  estacionId: bicicleta.estacionId.valor,
  alta: bicicleta.alta.toISOString(),
});

const aErrorContrato = ({ codigo, mensaje }: DomainError): ErrorContrato => ({
  codigo,
  mensaje,
});

const aRespuesta = (
  resultado: Result<Bicicleta, DomainError>,
): BicicletaRespuesta =>
  resultado.ok
    ? { ok: true, bicicleta: aContrato(resultado.value) }
    : { ok: false, error: aErrorContrato(resultado.error) };

@Controller()
export class BicicletasController {
  constructor(private readonly servicioBicicletas: IServicioBicicletas) {}

  @MessagePattern(ESTACIONES_PATTERNS.ALTA_BICICLETA)
  async alta(
    @Payload() comando: DarDeAltaBicicletaComando,
  ): Promise<BicicletaRespuesta> {
    return aRespuesta(await this.servicioBicicletas.altaBicicleta(comando));
  }

  @MessagePattern(ESTACIONES_PATTERNS.LISTAR_BICICLETAS)
  async listar(
    @Payload() consulta: ListarBicicletasConsulta,
  ): Promise<ListarBicicletasRespuesta> {
    const resultado = await this.servicioBicicletas.listarPorEstacion(consulta);

    if (!resultado.ok) {
      return { ok: false, error: aErrorContrato(resultado.error) };
    }
    return { ok: true, bicicletas: resultado.value.map(aContrato) };
  }

  @MessagePattern(ESTACIONES_PATTERNS.OBTENER_BICICLETA)
  async obtener(
    @Payload() consulta: ObtenerBicicletaConsulta,
  ): Promise<BicicletaRespuesta> {
    return aRespuesta(await this.servicioBicicletas.obtenerBicicleta(consulta));
  }
}

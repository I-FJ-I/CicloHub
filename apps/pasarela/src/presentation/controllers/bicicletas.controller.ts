import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { BicicletaContrato } from '@app/messaging-contracts';
import { AltaBicicletaDto } from '../../application/dto/alta-bicicleta.dto';
import { BicicletaIdParamDto } from '../../application/dto/bicicleta-id.param.dto';
import { BicicletaRespuestaDto } from '../../application/dto/bicicleta.respuesta.dto';
import { ErrorHttpDto } from '../../application/dto/error-http.respuesta.dto';
import { GestorQueryDto } from '../../application/dto/gestor.query.dto';
import { EstacionesPort } from '../../domain/ports/estaciones.port';
import { aExcepcionHttp, pedir } from './respuestas-estaciones';

@ApiTags('bicicletas')
@ApiServiceUnavailableResponse({
  description: 'estaciones no responde',
  type: ErrorHttpDto,
})
@Controller('bicicletas')
export class BicicletasController {
  constructor(private readonly estaciones: EstacionesPort) {}

  @Post()
  @ApiOperation({ summary: 'Dar de alta una bicicleta en una estación' })
  @ApiCreatedResponse({ type: BicicletaRespuestaDto })
  @ApiBadRequestResponse({
    description:
      'Cuerpo mal formado (ValidationPipe) o código o modelo no válidos',
    type: ErrorHttpDto,
  })
  @ApiNotFoundResponse({
    description:
      'ESTACION_NO_ENCONTRADA: no existe o es de otro gestor (no se revela que existe)',
    type: ErrorHttpDto,
  })
  @ApiConflictResponse({
    description:
      'CODIGO_BICICLETA_REPETIDO, LIMITE_BICICLETAS_ALCANZADO (100 en el plan ' +
      'Básico) o ESTACION_SIN_HUECOS',
    type: ErrorHttpDto,
  })
  async alta(@Body() dto: AltaBicicletaDto): Promise<BicicletaContrato> {
    const respuesta = await pedir(this.estaciones.altaBicicleta(dto));
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.bicicleta;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de una bicicleta' })
  @ApiOkResponse({ type: BicicletaRespuestaDto })
  @ApiBadRequestResponse({
    description: 'id o gestorId que no son un UUID v4',
    type: ErrorHttpDto,
  })
  @ApiNotFoundResponse({
    description:
      'BICICLETA_NO_ENCONTRADA: no existe o es de otro gestor (no se revela que existe)',
    type: ErrorHttpDto,
  })
  async obtener(
    @Param() params: BicicletaIdParamDto,
    @Query() query: GestorQueryDto,
  ): Promise<BicicletaContrato> {
    const respuesta = await pedir(
      this.estaciones.obtenerBicicleta({
        gestorId: query.gestorId,
        id: params.id,
      }),
    );
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.bicicleta;
  }
}

import { Controller, Get, Param, Post, Query, Body } from '@nestjs/common';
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
import type {
  EstadoSalud,
  EstacionContrato,
  DisponibilidadContrato,
  BicicletaContrato,
} from '@app/messaging-contracts';
import { EstacionesPort } from '../../domain/ports/estaciones.port';
import { AltaEstacionDto } from '../../application/dto/alta-estacion.dto';
import { EstacionIdParamDto } from '../../application/dto/estacion-id.param.dto';
import { GestorQueryDto } from '../../application/dto/gestor.query.dto';
import { EstacionRespuestaDto } from '../../application/dto/estacion.respuesta.dto';
import { DisponibilidadRespuestaDto } from '../../application/dto/disponibilidad.respuesta.dto';
import { SaludEstacionesDto } from '../../application/dto/salud-estaciones.respuesta.dto';
import { ErrorHttpDto } from '../../application/dto/error-http.respuesta.dto';
import { BicicletaRespuestaDto } from '../../application/dto/bicicleta.respuesta.dto';
import { aExcepcionHttp, pedir } from './respuestas-estaciones';

// id de ejemplo para la documentación OpenAPI
const EJEMPLO_ID = '9b2e4c6a-1d3f-4a5b-8c7d-6e5f4a3b2c1d';

@ApiTags('estaciones')
// Común a todos los endpoints: estaciones no contesta en 3 s
@ApiServiceUnavailableResponse({
  description: 'estaciones no responde',
  type: ErrorHttpDto,
})
@Controller('estaciones')
export class EstacionesController {
  constructor(private readonly estaciones: EstacionesPort) {}

  // Antes que @Get(':id'): si no, «health» se tomaría como un id
  @Get('health')
  @ApiOperation({ summary: 'Salud de estaciones (a través de Kafka)' })
  @ApiOkResponse({ type: SaludEstacionesDto })
  health(): Promise<EstadoSalud> {
    return pedir(this.estaciones.salud());
  }

  @Get()
  @ApiOperation({ summary: 'Listar las estaciones de un gestor' })
  @ApiOkResponse({
    description: 'Estaciones del gestor ([] si no tiene ninguna)',
    type: [EstacionRespuestaDto],
  })
  @ApiBadRequestResponse({
    description: 'gestorId ausente o que no es un UUID v4',
    type: ErrorHttpDto,
  })
  async listar(@Query() query: GestorQueryDto): Promise<EstacionContrato[]> {
    const respuesta = await pedir(
      this.estaciones.listar({ gestorId: query.gestorId }),
    );
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.estaciones;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de una estación' })
  @ApiOkResponse({ type: EstacionRespuestaDto })
  @ApiBadRequestResponse({
    description: 'id o gestorId que no son un UUID v4',
    type: ErrorHttpDto,
  })
  @ApiNotFoundResponse({
    description:
      'ESTACION_NO_ENCONTRADA: no existe o es de otro gestor (no se revela que existe)',
    type: ErrorHttpDto,
  })
  async obtener(
    @Param() params: EstacionIdParamDto,
    @Query() query: GestorQueryDto,
  ): Promise<EstacionContrato> {
    const respuesta = await pedir(
      this.estaciones.obtener({ gestorId: query.gestorId, id: params.id }),
    );
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.estacion;
  }

  @Get(':id/disponibilidad')
  @ApiOperation({
    summary: 'Disponibilidad de una estación (bicis y anclajes libres)',
    description:
      'Lee el modelo de lectura en Redis que mantiene proyectores (CQRS). ' +
      'Justo después del alta puede no estar calculada todavía (consistencia eventual).',
  })
  @ApiOkResponse({ type: DisponibilidadRespuestaDto })
  @ApiBadRequestResponse({
    description: 'id o gestorId que no son un UUID v4',
    type: ErrorHttpDto,
  })
  @ApiNotFoundResponse({
    description:
      'ESTACION_NO_ENCONTRADA (no existe o es de otro gestor) o ' +
      'DISPONIBILIDAD_NO_CALCULADA (el proyector aún no la ha escrito: reintentar)',
    type: ErrorHttpDto,
    examples: {
      ESTACION_NO_ENCONTRADA: {
        summary: 'No existe o es de otro gestor',
        value: {
          statusCode: 404,
          message: `No existe la estación ${EJEMPLO_ID}`,
          error: 'Not Found',
        },
      },
      DISPONIBILIDAD_NO_CALCULADA: {
        summary: 'Recién creada: el proyector aún no la ha escrito',
        value: {
          statusCode: 404,
          message: `La disponibilidad de la estación ${EJEMPLO_ID} aún no está calculada`,
          error: 'Not Found',
        },
      },
    },
  })
  async disponibilidad(
    @Param() params: EstacionIdParamDto,
    @Query() query: GestorQueryDto,
  ): Promise<DisponibilidadContrato> {
    const respuesta = await pedir(
      this.estaciones.disponibilidad({
        gestorId: query.gestorId,
        id: params.id,
      }),
    );
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.disponibilidad;
  }

  @Post()
  @ApiOperation({ summary: 'Dar de alta una estación' })
  @ApiCreatedResponse({ type: EstacionRespuestaDto })
  @ApiBadRequestResponse({
    description:
      'Cuerpo mal formado (ValidationPipe) o regla de dominio incumplida en estaciones',
    type: ErrorHttpDto,
  })
  @ApiConflictResponse({
    description:
      'LIMITE_PLAN_ALCANZADO: el plan del gestor no admite más estaciones',
    type: ErrorHttpDto,
  })
  async alta(@Body() dto: AltaEstacionDto): Promise<EstacionContrato> {
    const respuesta = await pedir(this.estaciones.alta(dto));
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.estacion;
  }

  @Get(':id/bicicletas')
  @ApiOperation({ summary: 'Bicicletas que están en una estación' })
  @ApiOkResponse({
    description: 'Bicicletas por código ([] si no hay ninguna)',
    type: [BicicletaRespuestaDto],
  })
  @ApiBadRequestResponse({
    description: 'id o gestorId que no son un UUID v4',
    type: ErrorHttpDto,
  })
  @ApiNotFoundResponse({
    description:
      'ESTACION_NO_ENCONTRADA: no existe o es de otro gestor (no se revela que existe)',
    type: ErrorHttpDto,
  })
  async bicicletas(
    @Param() params: EstacionIdParamDto,
    @Query() query: GestorQueryDto,
  ): Promise<BicicletaContrato[]> {
    const respuesta = await pedir(
      this.estaciones.listarBicicletas({
        gestorId: query.gestorId,
        estacionId: params.id,
      }),
    );
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.bicicletas;
  }
}

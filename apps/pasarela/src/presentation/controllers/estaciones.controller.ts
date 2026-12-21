import {
  BadRequestException,
  ConflictException,
  Controller,
  Get,
  HttpException,
  NotFoundException,
  Param,
  Post,
  Query,
  ServiceUnavailableException,
  Body,
} from '@nestjs/common';
import {
  type EstadoSalud,
  type EstacionContrato,
  type EstacionCreada,
  type ErrorContrato,
  type DisponibilidadContrato,
  CODIGO_DISPONIBILIDAD_NO_CALCULADA,
  CODIGO_ESTACION_NO_ENCONTRADA,
  CODIGO_LIMITE_PLAN,
} from '@app/messaging-contracts';
import { EstacionesPort } from '../../domain/ports/estaciones.port';
import { AltaEstacionDto } from '../../application/dto/alta-estacion.dto';
import { EstacionIdParamDto } from '../../application/dto/estacion-id.param.dto';
import { GestorQueryDto } from '../../application/dto/gestor.query.dto';

// Si estaciones no contesta (timeout de 3 s en el adaptador) → 503
const pedir = <T>(respuesta: Promise<T>): Promise<T> =>
  respuesta.catch(() => {
    throw new ServiceUnavailableException('estaciones no responde');
  });

// Traducción de los códigos de error de estaciones a HTTP
const aExcepcionHttp = ({ codigo, mensaje }: ErrorContrato): HttpException => {
  if (codigo === CODIGO_LIMITE_PLAN) return new ConflictException(mensaje);
  if (
    codigo === CODIGO_ESTACION_NO_ENCONTRADA ||
    codigo === CODIGO_DISPONIBILIDAD_NO_CALCULADA
  ) {
    return new NotFoundException(mensaje);
  }
  return new BadRequestException(mensaje);
};

@Controller('estaciones')
export class EstacionesController {
  constructor(private readonly estaciones: EstacionesPort) {}

  // Antes que @Get(':id'): si no, «health» se tomaría como un id
  @Get('health')
  health(): Promise<EstadoSalud> {
    return pedir(this.estaciones.salud());
  }

  @Get()
  async listar(@Query() query: GestorQueryDto): Promise<EstacionContrato[]> {
    const respuesta = await pedir(
      this.estaciones.listar({ gestorId: query.gestorId }),
    );
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.estaciones;
  }

  @Get(':id')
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
  async alta(@Body() dto: AltaEstacionDto): Promise<EstacionCreada> {
    const respuesta = await pedir(this.estaciones.alta(dto));
    if (!respuesta.ok) throw aExcepcionHttp(respuesta.error);
    return respuesta.estacion;
  }
}

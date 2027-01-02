import {
  Controller,
  Delete,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
  Get,
  Header,
  Query,
  Res,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  EstacionesService,
  type ErrorInscribir,
} from '../../application/services/servicio-estaciones';
import { SessionGuard } from '../guards/session.guard';

const ESTADO_HTTP: Record<ErrorInscribir['codigo'], HttpStatus> = {
  ESTACION_ID_INVALIDO: HttpStatus.BAD_REQUEST,
  ESTACION_NO_ENCONTRADA: HttpStatus.NOT_FOUND,
  PASARELA_NO_DISPONIBLE: HttpStatus.SERVICE_UNAVAILABLE,
};

const aExcepcionHttp = ({ codigo, mensaje }: ErrorInscribir): HttpException =>
  new HttpException(mensaje, ESTADO_HTTP[codigo]);

// El transportista sale siempre de la sesión, nunca de la petición
const transportistaDe = (req: Request): number => req.session.usuario!.id;

export interface EstadoInscripcion {
  estacionId: string;
  inscrita: boolean;
}

@Controller('estaciones')
@UseGuards(SessionGuard)
export class EstacionesController {
  constructor(private readonly estaciones: EstacionesService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async listar(
    @Query('nombre') filtro: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const nombre = typeof filtro === 'string' ? filtro.trim() : '';
    const r = await this.estaciones.listar(transportistaDe(req), nombre);
    if (!r.ok) {
      return res.status(ESTADO_HTTP[r.error.codigo]).render('estaciones', {
        titulo: 'Estaciones',
        nombre,
        error: r.error.mensaje,
      });
    }
    res.render('estaciones', {
      titulo: 'Estaciones',
      nombre,
      estaciones: r.value,
    });
  }

  @Post(':id/inscripcion')
  @HttpCode(HttpStatus.OK)
  async inscribir(
    @Param('id') id: string,
    @Req() req: Request,
  ): Promise<EstadoInscripcion> {
    const r = await this.estaciones.inscribir(transportistaDe(req), id);
    if (!r.ok) throw aExcepcionHttp(r.error);
    return { estacionId: id, inscrita: true };
  }

  @Delete(':id/inscripcion')
  async desinscribir(
    @Param('id') id: string,
    @Req() req: Request,
  ): Promise<EstadoInscripcion> {
    const r = await this.estaciones.desinscribir(transportistaDe(req), id);
    if (!r.ok) throw aExcepcionHttp(r.error);
    return { estacionId: id, inscrita: false };
  }
}

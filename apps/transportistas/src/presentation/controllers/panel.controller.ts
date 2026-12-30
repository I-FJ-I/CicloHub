import {
  Controller,
  Get,
  Header,
  HttpStatus,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import {
  EstacionesService,
  type EstacionTransportistas,
} from '../../application/services/servicio-estaciones';
import { SessionGuard } from '../guards/session.guard';

interface FilaPanel {
  id: string;
  titulo: string;
  libres?: number;
  bicis?: number;
  aviso?: string;
}
// Para el estado de calculada se muestran los huecos y bicis de esa estación.
function aviso(
  estado: Exclude<EstacionTransportistas['estado'], 'calculada'>,
): string {
  switch (estado) {
    case 'sin-calcular':
      return 'Aún no sabemos cuántos huecos y bicis tiene. Vuelve a mirar en un rato.';
    case 'no-consultable':
      return 'No hemos podido consultar sus huecos y sus bicis. Inténtalo de nuevo en unos minutos.';
    case 'no-disponible':
      return 'Ya no forma parte de CicloHub. Desinscríbete para quitarla de tu panel.';
    default:
      return estado satisfies never;
  }
}

function filaPanel(estacion: EstacionTransportistas): FilaPanel {
  const { id, estado } = estacion;
  if (estado === 'no-disponible') {
    // Sin nombre, se distingue por el comienzo de su id
    const corto = id.slice(0, 8);
    return {
      id,
      titulo: `Estación no disponible (${corto})`,
      aviso: aviso(estado),
    };
  }
  const { nombre } = estacion;
  if (estado === 'calculada') {
    const { libres, bicis } = estacion;
    return { id, titulo: nombre, libres, bicis };
  }
  return { id, titulo: nombre, aviso: aviso(estado) };
}

@Controller('panel')
@UseGuards(SessionGuard)
export class PanelController {
  constructor(private readonly estaciones: EstacionesService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async panel(@Req() req: Request, @Res() res: Response): Promise<void> {
    const { id, nombre } = req.session.usuario!;
    const r = await this.estaciones.estacionesTransportista(id);
    if (!r.ok) {
      return res
        .status(HttpStatus.SERVICE_UNAVAILABLE)
        .render('panel', { titulo: 'Panel', nombre, error: r.error.mensaje });
    }
    res.render('panel', {
      titulo: 'Panel',
      nombre,
      estaciones: r.value.map(filaPanel),
    });
  }
}

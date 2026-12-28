import { Controller, Get, Render, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { SessionGuard } from '../guards/session.guard';

@Controller('panel')
@UseGuards(SessionGuard)
export class PanelController {
  @Get()
  @Render('panel')
  panel(@Req() req: Request): { titulo: string; nombre?: string } {
    // El panel aún no se implementa.
    return { titulo: 'Panel', nombre: req.session.usuario?.nombre };
  }
}

import { Controller, Get, Render } from '@nestjs/common';

@Controller()
export class InicioController {
  @Get()
  @Render('inicio')
  inicio(): { titulo: string } {
    return { titulo: 'Inicio' };
  }
}

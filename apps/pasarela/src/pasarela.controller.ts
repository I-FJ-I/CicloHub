import { Controller, Get } from '@nestjs/common';
import { PasarelaService } from './pasarela.service';

@Controller()
export class PasarelaController {
  constructor(private readonly pasarelaService: PasarelaService) {}

  @Get()
  getHello(): string {
    return this.pasarelaService.getHello();
  }
}

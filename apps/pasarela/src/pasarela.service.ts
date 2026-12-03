import { Injectable } from '@nestjs/common';

@Injectable()
export class PasarelaService {
  getHello(): string {
    return 'Hello World!';
  }
}

import { Test, TestingModule } from '@nestjs/testing';
import { PasarelaController } from './pasarela.controller';
import { PasarelaService } from './pasarela.service';

describe('PasarelaController', () => {
  let pasarelaController: PasarelaController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [PasarelaController],
      providers: [PasarelaService],
    }).compile();

    pasarelaController = app.get<PasarelaController>(PasarelaController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(pasarelaController.getHello()).toBe('Hello World!');
    });
  });
});

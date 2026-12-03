import { Test, TestingModule } from '@nestjs/testing';
import { PartidosController } from './partidos.controller.js';
import { PartidosService } from './partidos.service.js';

describe('PartidosController', () => {
  let controller: PartidosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartidosController],
      providers: [{ provide: PartidosService, useValue: {} }],
    }).compile();

    controller = module.get<PartidosController>(PartidosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
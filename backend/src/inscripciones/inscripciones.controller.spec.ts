import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { InscripcionesController } from './inscripciones.controller.js';
import { InscripcionesService } from './inscripciones.service.js';

describe('InscripcionesController', () => {
  let controller: InscripcionesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InscripcionesController],
      providers: [{ provide: InscripcionesService, useValue: {} }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({})
      .compile();

    controller = module.get<InscripcionesController>(InscripcionesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
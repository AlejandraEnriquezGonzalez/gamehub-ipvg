import { Test, TestingModule } from '@nestjs/testing';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { ResultadosController } from './resultados.controller.js';
import { ResultadosService } from './resultados.service.js';

describe('ResultadosController', () => {
  let controller: ResultadosController;
  const service = { create: vi.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ResultadosController],
      providers: [{ provide: ResultadosService, useValue: service }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({})
      .compile();

    controller = module.get<ResultadosController>(ResultadosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('usa el id del token como administrador que registra', async () => {
    const dto = { partidoId: 1, puntajeLocal: 2, puntajeVisitante: 0 };

    await controller.create(dto, { user: { sub: 7 } });

    expect(service.create).toHaveBeenCalledWith(dto, 7);
  });
});
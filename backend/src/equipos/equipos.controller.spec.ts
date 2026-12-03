import { Test, TestingModule } from '@nestjs/testing';
import { EquiposController } from './equipos.controller.js';
import { EquiposService } from './equipos.service.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

describe('EquiposController', () => {
  let controller: EquiposController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EquiposController],
      providers: [
        {
          provide: EquiposService,
          useValue: {},
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<EquiposController>(EquiposController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
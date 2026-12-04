import { ConflictException, ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EquiposService } from './equipos.service.js';
import { Equipo } from './entities/equipo.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

describe('EquiposService', () => {
  let service: EquiposService;
  const equiposRepo = { findOne: vi.fn(), save: vi.fn() };
  const usuariosRepo = { findOne: vi.fn() };

  const capitan = { sub: 1, rol: 'estudiante' };
  const otro = { sub: 9, rol: 'estudiante' };
  const jugador = { id: 2, alias: 'jugador', activo: true };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EquiposService,
        { provide: getRepositoryToken(Equipo), useValue: equiposRepo },
        { provide: getRepositoryToken(Usuario), useValue: usuariosRepo },
      ],
    }).compile();
    service = module.get<EquiposService>(EquiposService);

    equiposRepo.findOne.mockResolvedValue({
      id: 1,
      capitan: { id: 1 },
      integrantes: [],
    });
    usuariosRepo.findOne.mockResolvedValue(jugador);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('el capitán puede agregar un integrante', async () => {
    await service.agregarIntegrante(1, 'jugador', capitan);

    expect(equiposRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ integrantes: [jugador] }),
    );
  });

  it('rechaza un integrante repetido', async () => {
    equiposRepo.findOne.mockResolvedValue({
      id: 1,
      capitan: { id: 1 },
      integrantes: [jugador],
    });

    await expect(
      service.agregarIntegrante(1, 'jugador', capitan),
    ).rejects.toThrow(ConflictException);
  });

  it('rechaza si no es capitán ni administrador', async () => {
    await expect(
      service.agregarIntegrante(1, 'jugador', otro),
    ).rejects.toThrow(ForbiddenException);
  });
});
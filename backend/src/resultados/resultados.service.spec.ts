import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Partido } from '../partidos/entities/partido.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { Resultado } from './entities/resultado.entity.js';
import { ResultadosService } from './resultados.service.js';

describe('ResultadosService - reglas de negocio', () => {
  let service: ResultadosService;

  // Simula el manager de la transacción
  const txManager = {
    create: vi.fn((_entidad, data) => data),
    save: vi.fn(async (data) => ({ id: 1, ...data })),
    update: vi.fn(),
  };
  const resultadosRepo = {
    manager: { transaction: vi.fn(async (callback) => callback(txManager)) },
    findOne: vi.fn(),
  };
  const partidosRepo = { findOne: vi.fn() };
  const usuariosRepo = { findOneBy: vi.fn() };

  const admin = { id: 1, rol: 'admin' };
  const estudiante = { id: 2, rol: 'estudiante' };
  const equipoLocal = { id: 10 };
  const equipoVisitante = { id: 20 };
  const partidoLiga = {
    id: 1,
    estado: 'programado',
    resultado: null,
    torneo: { modalidad: 'liga' },
    equipoLocal,
    equipoVisitante,
  };
  const dto = {
    partidoId: 1,
    puntajeLocal: 3,
    puntajeVisitante: 1,
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResultadosService,
        { provide: getRepositoryToken(Resultado), useValue: resultadosRepo },
        { provide: getRepositoryToken(Partido), useValue: partidosRepo },
        { provide: getRepositoryToken(Usuario), useValue: usuariosRepo },
      ],
    }).compile();
    service = module.get<ResultadosService>(ResultadosService);

    usuariosRepo.findOneBy.mockResolvedValue(admin);
    partidosRepo.findOne.mockResolvedValue(partidoLiga);
    resultadosRepo.findOne.mockResolvedValue({ id: 1 });
  });

  it('registra el resultado, define al ganador y finaliza el partido', async () => {
    await service.create(dto, 1);

    expect(txManager.create).toHaveBeenCalledWith(
      Resultado,
      expect.objectContaining({ ganador: equipoLocal, registradoPor: admin }),
    );
    expect(txManager.update).toHaveBeenCalledWith(Partido, 1, {
      estado: 'finalizado',
    });
  });

  it('gana el visitante cuando tiene más puntos', async () => {
    await service.create({ ...dto, puntajeLocal: 0, puntajeVisitante: 2 }, 1);

    expect(txManager.create).toHaveBeenCalledWith(
      Resultado,
      expect.objectContaining({ ganador: equipoVisitante }),
    );
  });

  it('permite empate en liga (ganador null)', async () => {
    await service.create({ ...dto, puntajeLocal: 1, puntajeVisitante: 1 }, 1);

    expect(txManager.create).toHaveBeenCalledWith(
      Resultado,
      expect.objectContaining({ ganador: null }),
    );
  });

  it('rechaza empate en eliminación directa', async () => {
    partidosRepo.findOne.mockResolvedValue({
      ...partidoLiga,
      torneo: { modalidad: 'eliminacion_directa' },
    });

    await expect(
      service.create({ ...dto, puntajeLocal: 2, puntajeVisitante: 2 }, 1),
    ).rejects.toThrow(BadRequestException);
  });

  it('rechaza si quien registra no es administrador', async () => {
    usuariosRepo.findOneBy.mockResolvedValue(estudiante);

    await expect(service.create(dto, 2)).rejects.toThrow(ForbiddenException);
  });

  it('rechaza si el partido no existe', async () => {
    partidosRepo.findOne.mockResolvedValue(null);

    await expect(service.create(dto, 1)).rejects.toThrow(NotFoundException);
  });

  it('rechaza si el partido ya tiene resultado', async () => {
    partidosRepo.findOne.mockResolvedValue({
      ...partidoLiga,
      resultado: { id: 5 },
    });

    await expect(service.create(dto, 1)).rejects.toThrow(ConflictException);
  });
});
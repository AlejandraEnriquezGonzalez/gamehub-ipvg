import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Inscripcion } from '../inscripciones/entities/inscripcion.entity.js';
import { Torneo } from '../torneos/entities/torneo.entity.js';
import { EstadoPartido, Partido } from './entities/partido.entity.js';
import { PartidosService } from './partidos.service.js';

describe('PartidosService - reglas de negocio', () => {
  let service: PartidosService;

  const partidosRepo = {
    create: vi.fn((data) => data),
    save: vi.fn(async (data) => ({ id: 1, ...data })),
    findOne: vi.fn(),
    remove: vi.fn(),
  };
  const torneosRepo = { findOneBy: vi.fn() };
  const inscripcionesRepo = { findOne: vi.fn() };

  const torneo = { id: 1, estado: 'proximo' };
  const dto = {
    torneoId: 1,
    equipoLocalId: 10,
    equipoVisitanteId: 20,
    fechaHora: '2026-12-20T15:00:00',
    ronda: 'Fecha 1',
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PartidosService,
        { provide: getRepositoryToken(Partido), useValue: partidosRepo },
        { provide: getRepositoryToken(Torneo), useValue: torneosRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionesRepo },
      ],
    }).compile();
    service = module.get<PartidosService>(PartidosService);
  });

  it('programa un partido entre dos equipos inscritos y aceptados', async () => {
    torneosRepo.findOneBy.mockResolvedValue(torneo);
    inscripcionesRepo.findOne.mockImplementation(async ({ where }) => ({
      estado: 'aceptada',
      equipo: { id: where.equipo.id },
    }));

    const partido = await service.create(dto);
    expect(partido.id).toBe(1);
    expect(partidosRepo.save).toHaveBeenCalled();
  });

  it('rechaza un partido con el mismo equipo como local y visitante', async () => {
    await expect(
      service.create({ ...dto, equipoVisitanteId: 10 }),
    ).rejects.toThrow(BadRequestException);
    expect(torneosRepo.findOneBy).not.toHaveBeenCalled();
  });

  it('rechaza si el torneo no existe', async () => {
    torneosRepo.findOneBy.mockResolvedValue(null);
    await expect(service.create(dto)).rejects.toThrow(NotFoundException);
  });

  it('rechaza si un equipo no está inscrito en el torneo', async () => {
    torneosRepo.findOneBy.mockResolvedValue(torneo);
    inscripcionesRepo.findOne.mockResolvedValue(null);
    await expect(service.create(dto)).rejects.toThrow('no está inscrito');
  });

  it('rechaza si la inscripción del equipo aún no fue aceptada', async () => {
    torneosRepo.findOneBy.mockResolvedValue(torneo);
    inscripcionesRepo.findOne.mockResolvedValue({
      estado: 'pendiente',
      equipo: { id: 10 },
    });
    await expect(service.create(dto)).rejects.toThrow('aún no ha sido aceptada');
  });

  it('no permite pasar un partido a finalizado manualmente', async () => {
    partidosRepo.findOne.mockResolvedValue({ id: 1, estado: 'programado' });
    await expect(
      service.update(1, { estado: EstadoPartido.FINALIZADO }),
    ).rejects.toThrow(BadRequestException);
  });

  it('responde NotFound si el partido no existe', async () => {
    partidosRepo.findOne.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('no elimina un partido que ya tiene resultado', async () => {
    partidosRepo.findOne.mockResolvedValue({ id: 1, resultado: { id: 3 } });
    await expect(service.remove(1)).rejects.toThrow(ConflictException);
  });
});
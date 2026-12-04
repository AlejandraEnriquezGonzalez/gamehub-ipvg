import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Inscripcion } from '../inscripciones/entities/inscripcion.entity.js';
import { Resultado } from '../resultados/entities/resultado.entity.js';
import { Torneo } from '../torneos/entities/torneo.entity.js';
import { RankingService } from './ranking.service.js';

describe('RankingService', () => {
  let service: RankingService;
  const torneosRepo = { findOneBy: vi.fn() };
  const inscripcionesRepo = { find: vi.fn() };
  const resultadosRepo = { find: vi.fn() };

  const alfa = { id: 1, nombre: 'Alfa' };
  const beta = { id: 2, nombre: 'Beta' };
  const gamma = { id: 3, nombre: 'Gamma' };

  const resultado = (
    equipoLocal: typeof alfa,
    equipoVisitante: typeof alfa,
    puntajeLocal: number,
    puntajeVisitante: number,
  ) => ({
    partido: { equipoLocal, equipoVisitante },
    puntajeLocal,
    puntajeVisitante,
  });

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RankingService,
        { provide: getRepositoryToken(Torneo), useValue: torneosRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionesRepo },
        { provide: getRepositoryToken(Resultado), useValue: resultadosRepo },
      ],
    }).compile();
    service = module.get<RankingService>(RankingService);

    torneosRepo.findOneBy.mockResolvedValue({
      id: 1,
      nombre: 'Copa',
      modalidad: 'liga',
    });
    inscripcionesRepo.find.mockResolvedValue([
      { equipo: alfa },
      { equipo: beta },
      { equipo: gamma },
    ]);
    resultadosRepo.find.mockResolvedValue([]);
  });

  it('calcula puntos y ordena la tabla a partir de los resultados', async () => {
    resultadosRepo.find.mockResolvedValue([
      resultado(beta, alfa, 3, 1),
      resultado(gamma, alfa, 0, 0),
    ]);

    const { posiciones } = await service.obtenerRanking(1);

    expect(posiciones.map((f) => f.equipo)).toEqual(['Beta', 'Gamma', 'Alfa']);
    expect(posiciones[0]).toMatchObject({
      posicion: 1,
      ganados: 1,
      diferencia: 2,
      puntos: 3,
    });
    expect(posiciones[2]).toMatchObject({
      jugados: 2,
      empatados: 1,
      perdidos: 1,
      puntos: 1,
    });
  });

  it('muestra en cero a los equipos que aún no juegan', async () => {
    const { posiciones } = await service.obtenerRanking(1);

    expect(posiciones).toHaveLength(3);
    expect(posiciones.every((f) => f.puntos === 0 && f.jugados === 0)).toBe(true);
  });

  it('rechaza si el torneo no existe', async () => {
    torneosRepo.findOneBy.mockResolvedValue(null);

    await expect(service.obtenerRanking(99)).rejects.toThrow(NotFoundException);
  });
});
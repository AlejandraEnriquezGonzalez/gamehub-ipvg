import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from '../equipos/entities/equipo.entity.js';
import {
  EstadoInscripcion,
  Inscripcion,
} from '../inscripciones/entities/inscripcion.entity.js';
import { EstadoTorneo, Torneo } from '../torneos/entities/torneo.entity.js';
import { CreatePartidoDto } from './dto/create-partido.dto.js';
import { FiltroPartidosDto } from './dto/filtro-partidos.dto.js';
import { UpdatePartidoDto } from './dto/update-partido.dto.js';
import { EstadoPartido, Partido } from './entities/partido.entity.js';

@Injectable()
export class PartidosService {
  constructor(
    @InjectRepository(Partido)
    private readonly partidosRepository: Repository<Partido>,
    @InjectRepository(Torneo)
    private readonly torneosRepository: Repository<Torneo>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionesRepository: Repository<Inscripcion>,
  ) {}

  async create(dto: CreatePartidoDto): Promise<Partido> {
    // Regla: un partido enfrenta a dos equipos distintos
    if (dto.equipoLocalId === dto.equipoVisitanteId) {
      throw new BadRequestException(
        'Un partido debe enfrentar a dos equipos distintos',
      );
    }

    const torneo = await this.torneosRepository.findOneBy({ id: dto.torneoId });
    if (!torneo) {
      throw new NotFoundException(`El torneo con id ${dto.torneoId} no existe`);
    }
    if (
      torneo.estado === EstadoTorneo.FINALIZADO ||
      torneo.estado === EstadoTorneo.CANCELADO
    ) {
      throw new BadRequestException(
        `El torneo está ${torneo.estado} y no admite nuevos partidos`,
      );
    }

    // Regla: ambos equipos deben estar inscritos (y aceptados) en el mismo torneo
    const equipoLocal = await this.obtenerEquipoInscrito(
      torneo.id,
      dto.equipoLocalId,
    );
    const equipoVisitante = await this.obtenerEquipoInscrito(
      torneo.id,
      dto.equipoVisitanteId,
    );

    const partido = this.partidosRepository.create({
      torneo,
      equipoLocal,
      equipoVisitante,
      fechaHora: new Date(dto.fechaHora),
      ronda: dto.ronda,
    });
    return this.partidosRepository.save(partido);
  }

  // Calendario: filtros combinables por torneo, equipo, estado y rango de fechas
  findAll(filtros: FiltroPartidosDto): Promise<Partido[]> {
    const query = this.partidosRepository
      .createQueryBuilder('partido')
      .leftJoinAndSelect('partido.torneo', 'torneo')
      .leftJoinAndSelect('partido.equipoLocal', 'equipoLocal')
      .leftJoinAndSelect('partido.equipoVisitante', 'equipoVisitante')
      .leftJoinAndSelect('partido.resultado', 'resultado');

    if (filtros.torneoId) {
      query.andWhere('torneo.id = :torneoId', { torneoId: filtros.torneoId });
    }
    if (filtros.equipoId) {
      query.andWhere(
        '(equipoLocal.id = :equipoId OR equipoVisitante.id = :equipoId)',
        { equipoId: filtros.equipoId },
      );
    }
    if (filtros.estado) {
      query.andWhere('partido.estado = :estado', { estado: filtros.estado });
    }
    if (filtros.desde) {
      query.andWhere('partido.fechaHora >= :desde', {
        desde: new Date(filtros.desde),
      });
    }
    if (filtros.hasta) {
      query.andWhere('partido.fechaHora <= :hasta', {
        hasta: new Date(filtros.hasta),
      });
    }

    return query.orderBy('partido.fechaHora', 'ASC').getMany();
  }

  async findOne(id: number): Promise<Partido> {
    const partido = await this.partidosRepository.findOne({
      where: { id },
      relations: {
        torneo: true,
        equipoLocal: true,
        equipoVisitante: true,
        resultado: { ganador: true },
      },
    });
    if (!partido) {
      throw new NotFoundException(`El partido con id ${id} no existe`);
    }
    return partido;
  }

  async update(id: number, dto: UpdatePartidoDto): Promise<Partido> {
    const partido = await this.findOne(id);

    if (partido.estado === EstadoPartido.FINALIZADO) {
      throw new BadRequestException('Un partido finalizado no puede modificarse');
    }
    // El estado "finalizado" solo se asigna al registrar el resultado oficial
    if (dto.estado === EstadoPartido.FINALIZADO) {
      throw new BadRequestException(
        'El estado finalizado se asigna al registrar el resultado del partido',
      );
    }

    if (dto.fechaHora) partido.fechaHora = new Date(dto.fechaHora);
    if (dto.ronda) partido.ronda = dto.ronda;
    if (dto.estado) partido.estado = dto.estado;
    return this.partidosRepository.save(partido);
  }

  async remove(id: number): Promise<{ mensaje: string }> {
    const partido = await this.findOne(id);
    if (partido.resultado) {
      throw new ConflictException(
        'No se puede eliminar un partido que ya tiene resultado registrado',
      );
    }
    await this.partidosRepository.remove(partido);
    return { mensaje: `Partido ${id} eliminado correctamente` };
  }

  // Devuelve el equipo solo si tiene una inscripción aceptada en el torneo
  private async obtenerEquipoInscrito(
    torneoId: number,
    equipoId: number,
  ): Promise<Equipo> {
    const inscripcion = await this.inscripcionesRepository.findOne({
      where: { torneo: { id: torneoId }, equipo: { id: equipoId } },
      relations: { equipo: true },
    });
    if (!inscripcion) {
      throw new BadRequestException(
        `El equipo ${equipoId} no está inscrito en el torneo ${torneoId}`,
      );
    }
    if (inscripcion.estado !== EstadoInscripcion.ACEPTADA) {
      throw new BadRequestException(
        `La inscripción del equipo ${equipoId} aún no ha sido aceptada`,
      );
    }
    return inscripcion.equipo;
  }
}
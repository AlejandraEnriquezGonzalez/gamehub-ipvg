import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from '../equipos/entities/equipo.entity.js';
import { EstadoPartido, Partido } from '../partidos/entities/partido.entity.js';
import { ModalidadTorneo } from '../torneos/entities/torneo.entity.js';
import { RolUsuario, Usuario } from '../usuarios/entities/usuario.entity.js';
import { CreateResultadoDto } from './dto/create-resultado.dto.js';
import { FiltroResultadosDto } from './dto/filtro-resultados.dto.js';
import { UpdateResultadoDto } from './dto/update-resultado.dto.js';
import { Resultado } from './entities/resultado.entity.js';

@Injectable()
export class ResultadosService {
  constructor(
    @InjectRepository(Resultado)
    private readonly resultadosRepository: Repository<Resultado>,
    @InjectRepository(Partido)
    private readonly partidosRepository: Repository<Partido>,
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async create(dto: CreateResultadoDto): Promise<Resultado> {
    // Regla: solo el administrador registra resultados oficiales
    const usuario = await this.usuariosRepository.findOneBy({
      id: dto.registradoPorId,
    });
    if (!usuario) {
      throw new NotFoundException(
        `El usuario con id ${dto.registradoPorId} no existe`,
      );
    }
    if (usuario.rol !== RolUsuario.ADMIN) {
      throw new ForbiddenException(
        'Solo un administrador puede registrar resultados oficiales',
      );
    }

    // Regla: el resultado solo puede registrarse para un partido existente
    const partido = await this.partidosRepository.findOne({
      where: { id: dto.partidoId },
      relations: {
        torneo: true,
        equipoLocal: true,
        equipoVisitante: true,
        resultado: true,
      },
    });
    if (!partido) {
      throw new NotFoundException(`El partido con id ${dto.partidoId} no existe`);
    }
    if (partido.resultado) {
      throw new ConflictException('Este partido ya tiene un resultado registrado');
    }
    if (partido.estado === EstadoPartido.CANCELADO) {
      throw new BadRequestException(
        'No se puede registrar resultado de un partido cancelado',
      );
    }

    const ganador = this.calcularGanador(
      partido,
      dto.puntajeLocal,
      dto.puntajeVisitante,
    );

    // Transacción: se guarda el resultado y el partido pasa a "finalizado"
    // juntos, o no se guarda ninguno de los dos
    const id = await this.resultadosRepository.manager.transaction(
      async (manager) => {
        const resultado = manager.create(Resultado, {
          partido,
          puntajeLocal: dto.puntajeLocal,
          puntajeVisitante: dto.puntajeVisitante,
          ganador,
          registradoPor: usuario,
        });
        const guardado = await manager.save(resultado);
        await manager.update(Partido, partido.id, {
          estado: EstadoPartido.FINALIZADO,
        });
        return guardado.id;
      },
    );

    return this.findOne(id);
  }

  findAll(filtros: FiltroResultadosDto): Promise<Resultado[]> {
    return this.resultadosRepository.find({
      where: filtros.torneoId
        ? { partido: { torneo: { id: filtros.torneoId } } }
        : {},
      relations: {
        partido: { torneo: true, equipoLocal: true, equipoVisitante: true },
        ganador: true,
        registradoPor: true,
      },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Resultado> {
    const resultado = await this.resultadosRepository.findOne({
      where: { id },
      relations: {
        partido: { torneo: true, equipoLocal: true, equipoVisitante: true },
        ganador: true,
        registradoPor: true,
      },
    });
    if (!resultado) {
      throw new NotFoundException(`El resultado con id ${id} no existe`);
    }
    return resultado;
  }

  // Corrección de puntajes: el ganador se recalcula, nunca se escribe a mano
  async update(id: number, dto: UpdateResultadoDto): Promise<Resultado> {
    const resultado = await this.findOne(id);
    const puntajeLocal = dto.puntajeLocal ?? resultado.puntajeLocal;
    const puntajeVisitante = dto.puntajeVisitante ?? resultado.puntajeVisitante;

    resultado.ganador = this.calcularGanador(
      resultado.partido,
      puntajeLocal,
      puntajeVisitante,
    );
    resultado.puntajeLocal = puntajeLocal;
    resultado.puntajeVisitante = puntajeVisitante;
    return this.resultadosRepository.save(resultado);
  }

  // Ganador = equipo con más puntos; empate = null (solo permitido en liga)
  private calcularGanador(
    partido: Partido,
    puntajeLocal: number,
    puntajeVisitante: number,
  ): Equipo | null {
    if (puntajeLocal === puntajeVisitante) {
      if (partido.torneo.modalidad === ModalidadTorneo.ELIMINACION_DIRECTA) {
        throw new BadRequestException(
          'En un torneo de eliminación directa no se permite empate',
        );
      }
      return null;
    }
    return puntajeLocal > puntajeVisitante
      ? partido.equipoLocal
      : partido.equipoVisitante;
  }
}

import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Equipo } from './entities/equipo.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { CrearEquipoDto } from './dto/crear-equipo.dto.js';
import { ActualizarEquipoDto } from './dto/actualizar-equipo.dto.js';

@Injectable()
export class EquiposService {
  constructor(
    @InjectRepository(Equipo)
    private readonly equiposRepository: Repository<Equipo>,

    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async crear(
    crearEquipoDto: CrearEquipoDto,
    usuarioActual: { sub: number; rol: string },
  ) {
    const { nombre, capitanId, juegoPreferido } = crearEquipoDto;

    const equipoExistente = await this.equiposRepository.findOne({
      where: { nombre },
    });

    if (equipoExistente) {
      throw new ConflictException('El nombre del equipo ya existe');
    }

    // El estudiante solo puede crear un equipo para sí mismo.
    const idCapitan =
      usuarioActual.rol === 'admin' ? capitanId : usuarioActual.sub;

    const capitan = await this.usuariosRepository.findOne({
      where: { id: idCapitan },
    });

    if (!capitan) {
      throw new NotFoundException('El capitán no existe');
    }

    const nuevoEquipo = this.equiposRepository.create({
      nombre,
      capitan,
      juegoPreferido,
    });

    return this.equiposRepository.save(nuevoEquipo);
  }

  async listar() {
    return this.equiposRepository.find({
      relations: {
        capitan: true,
      },
    });
  }

  async buscarPorId(id: number) {
    const equipo = await this.equiposRepository.findOne({
      where: { id },
      relations: {
        capitan: true,
      },
    });

    if (!equipo) {
      throw new NotFoundException('El equipo no existe');
    }

    return equipo;
  }

  async actualizar(
    id: number,
    actualizarEquipoDto: ActualizarEquipoDto,
    usuarioActual: { sub: number; rol: string },
  ) {
    const equipo = await this.buscarPorId(id);

    // Solo el capitán o el administrador pueden modificarlo.
    if (
      equipo.capitan.id !== usuarioActual.sub &&
      usuarioActual.rol !== 'admin'
    ) {
      throw new ForbiddenException(
        'No tienes permisos para modificar este equipo',
      );
    }

    const { nombre, capitanId, juegoPreferido, estado } =
      actualizarEquipoDto;

    if (nombre && nombre !== equipo.nombre) {
      const equipoExistente = await this.equiposRepository.findOne({
        where: { nombre },
      });

      if (equipoExistente) {
        throw new ConflictException('El nombre del equipo ya existe');
      }

      equipo.nombre = nombre;
    }

    if (capitanId !== undefined) {
      const capitan = await this.usuariosRepository.findOne({
        where: { id: capitanId },
      });

      if (!capitan) {
        throw new NotFoundException('El capitán no existe');
      }

      equipo.capitan = capitan;
    }

    if (juegoPreferido !== undefined) {
      equipo.juegoPreferido = juegoPreferido;
    }

    if (estado !== undefined) {
      equipo.estado = estado;
    }

    return this.equiposRepository.save(equipo);
  }

  async eliminar(
    id: number,
    usuarioActual: { sub: number; rol: string },
  ) {
    const equipo = await this.buscarPorId(id);

    // Solo el capitán o el administrador pueden eliminarlo.
    if (
      equipo.capitan.id !== usuarioActual.sub &&
      usuarioActual.rol !== 'admin'
    ) {
      throw new ForbiddenException(
        'No tienes permisos para eliminar este equipo',
      );
    }

    await this.equiposRepository.remove(equipo);

    return {
      mensaje: 'Equipo eliminado correctamente',
    };
  }
}

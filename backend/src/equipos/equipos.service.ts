import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';

import { Equipo } from './entities/equipo.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';
import { CrearEquipoDto } from './dto/crear-equipo.dto.js';
import { ActualizarEquipoDto } from './dto/actualizar-equipo.dto.js';

type UsuarioActual = { sub: number; rol: string };

@Injectable()
export class EquiposService {
  constructor(
    @InjectRepository(Equipo)
    private readonly equiposRepository: Repository<Equipo>,

    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async crear(crearEquipoDto: CrearEquipoDto, usuarioActual: UsuarioActual) {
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
      relations: { capitan: true },
    });
  }

  async buscarPorId(id: number) {
    const equipo = await this.equiposRepository.findOne({
      where: { id },
      relations: { capitan: true, integrantes: true },
    });

    if (!equipo) {
      throw new NotFoundException('El equipo no existe');
    }

    return equipo;
  }

  async actualizar(
    id: number,
    actualizarEquipoDto: ActualizarEquipoDto,
    usuarioActual: UsuarioActual,
  ) {
    const equipo = await this.buscarPorId(id);
    this.validarPermiso(equipo, usuarioActual);

    const { nombre, capitanId, juegoPreferido, estado } = actualizarEquipoDto;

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

  async agregarIntegrante(
    id: number,
    alias: string,
    usuarioActual: UsuarioActual,
  ) {
    const equipo = await this.buscarPorId(id);
    this.validarPermiso(equipo, usuarioActual);

    const usuario = await this.usuariosRepository.findOne({
      where: { alias },
    });

    if (!usuario || !usuario.activo) {
      throw new NotFoundException(`No existe un usuario activo "${alias}"`);
    }

    if (usuario.id === equipo.capitan.id) {
      throw new ConflictException('El capitán ya forma parte del equipo');
    }

    if (equipo.integrantes.some((i) => i.id === usuario.id)) {
      throw new ConflictException('El usuario ya es integrante del equipo');
    }

    equipo.integrantes.push(usuario);
    await this.equiposRepository.save(equipo);

    return this.buscarPorId(id);
  }

  async quitarIntegrante(
    id: number,
    usuarioId: number,
    usuarioActual: UsuarioActual,
  ) {
    const equipo = await this.buscarPorId(id);
    this.validarPermiso(equipo, usuarioActual);

    if (!equipo.integrantes.some((i) => i.id === usuarioId)) {
      throw new NotFoundException('Ese usuario no es integrante del equipo');
    }

    equipo.integrantes = equipo.integrantes.filter((i) => i.id !== usuarioId);
    await this.equiposRepository.save(equipo);

    return this.buscarPorId(id);
  }

  async eliminar(id: number, usuarioActual: UsuarioActual) {
    const equipo = await this.buscarPorId(id);
    this.validarPermiso(equipo, usuarioActual);

    try {
      await this.equiposRepository.remove(equipo);
    } catch (error) {
      if (error instanceof QueryFailedError) {
        throw new ConflictException(
          'No se puede eliminar un equipo con inscripciones o partidos',
        );
      }
      throw error;
    }

    return { mensaje: 'Equipo eliminado correctamente' };
  }

  // Solo el capitán o el administrador pueden gestionar el equipo
  private validarPermiso(equipo: Equipo, usuarioActual: UsuarioActual) {
    if (
      equipo.capitan.id !== usuarioActual.sub &&
      usuarioActual.rol !== 'admin'
    ) {
      throw new ForbiddenException(
        'No tienes permisos para gestionar este equipo',
      );
    }
  }
}
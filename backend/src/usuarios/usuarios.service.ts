import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Usuario } from './entities/usuario.entity.js';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuariosRepository: Repository<Usuario>,
  ) {}

  async crear(crearUsuarioDto: CrearUsuarioDto) {
    const { nombre, alias, correo, password } = crearUsuarioDto;

    const usuarioExistente = await this.usuariosRepository.findOne({
      where: [{ correo }, { alias }],
    });

    if (usuarioExistente) {
      if (usuarioExistente.correo === correo) {
        throw new ConflictException(
          'El correo ya está registrado',
        );
      }

      throw new ConflictException(
        'El alias ya está registrado',
      );
    }

    const passwordEncriptada = await bcrypt.hash(password, 10);

    const nuevoUsuario = this.usuariosRepository.create({
      nombre,
      alias,
      correo,
      password: passwordEncriptada,
    });

    const usuarioGuardado =
      await this.usuariosRepository.save(nuevoUsuario);

    const { password: _, ...usuarioSinPassword } = usuarioGuardado;

    return usuarioSinPassword;
  }
  async actualizarPerfil(id: number, dto: ActualizarPerfilDto) {
  const usuario = await this.usuariosRepository.findOneBy({ id });

  if (!usuario) {
    throw new NotFoundException('Usuario no encontrado');
  }

  if (dto.correo) {
    const correoExistente = await this.usuariosRepository.findOneBy({
      correo: dto.correo,
    });

    if (correoExistente && correoExistente.id !== id) {
      throw new ConflictException('El correo ya está registrado');
    }
  }

  if (dto.alias) {
    const aliasExistente = await this.usuariosRepository.findOneBy({
      alias: dto.alias,
    });

    if (aliasExistente && aliasExistente.id !== id) {
      throw new ConflictException('El alias ya está registrado');
    }
  }

  if (dto.nombre !== undefined) {
    usuario.nombre = dto.nombre.trim();
  }

  if (dto.alias !== undefined) {
    usuario.alias = dto.alias.trim();
  }

  if (dto.correo !== undefined) {
    usuario.correo = dto.correo.trim();
  }

  const actualizado = await this.usuariosRepository.save(usuario);

  const { password: _, ...usuarioSinPassword } = actualizado;

  return usuarioSinPassword;
  }
  async buscarPorCorreoConPassword(correo: string) {
  return this.usuariosRepository
    .createQueryBuilder('usuario')
    .addSelect('usuario.password')
    .where('usuario.correo = :correo', { correo })
    .getOne();
  }
  async obtenerPerfil(id: number) {
  const usuario = await this.usuariosRepository.findOneBy({ id });

  if (!usuario) {
    throw new NotFoundException('Usuario no encontrado');
  }

  return usuario;
  }
}
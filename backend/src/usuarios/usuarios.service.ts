
import {
  Injectable,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Usuario } from './entities/usuario.entity.js';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';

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
  async buscarPorCorreoConPassword(correo: string) {
  return this.usuariosRepository
    .createQueryBuilder('usuario')
    .addSelect('usuario.password')
    .where('usuario.correo = :correo', { correo })
    .getOne();
  }
}
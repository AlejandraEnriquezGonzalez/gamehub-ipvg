import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  Patch,
} from '@nestjs/common';

import { UsuariosService } from './usuarios.service.js';
import { CrearUsuarioDto } from './dto/crear-usuario.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
  ) {}

  @Post('registro')
  crear(@Body() crearUsuarioDto: CrearUsuarioDto) {
    return this.usuariosService.crear(crearUsuarioDto);
  }

  @Get('perfil')
  @UseGuards(JwtAuthGuard)
  perfil(@Req() request: any) {
    return this.usuariosService.obtenerPerfil(request.user.sub);
  }

  @Patch('perfil')
  @UseGuards(JwtAuthGuard)
  actualizarPerfil(
    @Req() request: any,
    @Body() dto: ActualizarPerfilDto,
  ) {
    return this.usuariosService.actualizarPerfil(
      request.user.sub,
      dto,
    );
  }

  @Get('solo-admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  soloAdmin(@Req() request: any) {
    return {
      mensaje: 'Acceso permitido solo para administradores',
      usuario: request.user,
    };
  }
}
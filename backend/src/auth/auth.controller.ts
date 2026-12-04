import { Controller, Post, Body } from '@nestjs/common';

import { AuthService } from './auth.service.js';
import { IniciarSesionDto } from './dto/iniciar-sesion.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() iniciarSesionDto: IniciarSesionDto) {
    const { correo, password } = iniciarSesionDto;

    return this.authService.login(correo, password);
  }
}
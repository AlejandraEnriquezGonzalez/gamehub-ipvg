
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { EquiposController } from './equipos.controller.js';
import { EquiposService } from './equipos.service.js';
import { Equipo } from './entities/equipo.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

import { AuthModule } from '../auth/auth.module.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Equipo, Usuario]),
    AuthModule,
  ],
  controllers: [EquiposController],
  providers: [EquiposService, JwtAuthGuard],
  exports: [EquiposService],
})
export class EquiposModule {}

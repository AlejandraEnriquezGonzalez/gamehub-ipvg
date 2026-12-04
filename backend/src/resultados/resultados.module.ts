import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module.js';
import { ResultadosController } from './resultados.controller.js';
import { ResultadosService } from './resultados.service.js';
import { Resultado } from './entities/resultado.entity.js';
import { Partido } from '../partidos/entities/partido.entity.js';
import { Usuario } from '../usuarios/entities/usuario.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Resultado, Partido, Usuario]),
    AuthModule,
  ],
  controllers: [ResultadosController],
  providers: [ResultadosService],
  exports: [TypeOrmModule, ResultadosService],
})
export class ResultadosModule {}
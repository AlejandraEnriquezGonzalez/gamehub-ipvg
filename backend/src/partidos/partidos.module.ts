import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module.js';
import { PartidosController } from './partidos.controller.js';
import { PartidosService } from './partidos.service.js';
import { Partido } from './entities/partido.entity.js';
import { Torneo } from '../torneos/entities/torneo.entity.js';
import { Inscripcion } from '../inscripciones/entities/inscripcion.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Partido, Torneo, Inscripcion]),
    AuthModule,
  ],
  controllers: [PartidosController],
  providers: [PartidosService],
  exports: [TypeOrmModule, PartidosService],
})
export class PartidosModule {}
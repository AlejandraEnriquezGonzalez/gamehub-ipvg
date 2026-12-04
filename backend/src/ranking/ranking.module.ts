import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../inscripciones/entities/inscripcion.entity.js';
import { Resultado } from '../resultados/entities/resultado.entity.js';
import { Torneo } from '../torneos/entities/torneo.entity.js';
import { RankingController } from './ranking.controller.js';
import { RankingService } from './ranking.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Torneo, Inscripcion, Resultado])],
  controllers: [RankingController],
  providers: [RankingService],
})
export class RankingModule {}
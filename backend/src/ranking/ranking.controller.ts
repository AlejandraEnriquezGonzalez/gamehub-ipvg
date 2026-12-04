import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { RankingService } from './ranking.service.js';

@ApiTags('Ranking')
@Controller('torneos')
export class RankingController {
  constructor(private readonly rankingService: RankingService) {}

  @Get(':id/ranking')
  @ApiOperation({ summary: 'Tabla de posiciones calculada de un torneo' })
  @ApiResponse({ status: 404, description: 'Torneo no encontrado' })
  obtenerRanking(@Param('id', ParseIntPipe) id: number) {
    return this.rankingService.obtenerRanking(id);
  }
}
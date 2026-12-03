import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsEnum, IsInt, IsOptional } from 'class-validator';
import { EstadoPartido } from '../entities/partido.entity.js';

export class FiltroPartidosDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  torneoId?: number;

  @ApiPropertyOptional({
    example: 1,
    description: 'Partidos donde juega el equipo (como local o visitante)',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  equipoId?: number;

  @ApiPropertyOptional({ enum: EstadoPartido })
  @IsOptional()
  @IsEnum(EstadoPartido)
  estado?: EstadoPartido;

  @ApiPropertyOptional({ example: '2026-12-01T00:00:00' })
  @IsOptional()
  @IsDateString()
  desde?: string;

  @ApiPropertyOptional({ example: '2026-12-31T23:59:59' })
  @IsOptional()
  @IsDateString()
  hasta?: string;
}
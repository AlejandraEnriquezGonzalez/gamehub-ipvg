import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { EstadoPartido } from '../entities/partido.entity.js';

// Solo se puede reprogramar, cambiar la ronda o el estado.
// Los equipos y el torneo no se cambian: si hay error, se elimina y se crea de nuevo.
export class UpdatePartidoDto {
  @ApiPropertyOptional({ example: '2026-12-21T16:00:00' })
  @IsOptional()
  @IsDateString({}, { message: 'fechaHora debe ser una fecha válida' })
  fechaHora?: string;

  @ApiPropertyOptional({ example: 'Semifinal' })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'La ronda no puede estar vacía' })
  @MaxLength(100)
  ronda?: string;

  @ApiPropertyOptional({ enum: EstadoPartido })
  @IsOptional()
  @IsEnum(EstadoPartido)
  estado?: EstadoPartido;
}
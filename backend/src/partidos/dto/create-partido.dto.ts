import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreatePartidoDto {
  @ApiProperty({ example: 1, description: 'ID del torneo' })
  @IsInt({ message: 'torneoId debe ser un número entero' })
  @IsPositive()
  torneoId: number;

  @ApiProperty({ example: 1, description: 'ID del equipo local' })
  @IsInt({ message: 'equipoLocalId debe ser un número entero' })
  @IsPositive()
  equipoLocalId: number;

  @ApiProperty({ example: 2, description: 'ID del equipo visitante' })
  @IsInt({ message: 'equipoVisitanteId debe ser un número entero' })
  @IsPositive()
  equipoVisitanteId: number;

  @ApiProperty({ example: '2026-12-20T15:00:00' })
  @IsDateString({}, { message: 'fechaHora debe ser una fecha válida' })
  fechaHora: string;

  @ApiProperty({ example: 'Fase de grupos - Fecha 1' })
  @IsString()
  @IsNotEmpty({ message: 'La ronda es obligatoria' })
  @MaxLength(100)
  ronda: string;
}
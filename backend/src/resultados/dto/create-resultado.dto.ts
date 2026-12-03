import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, Min } from 'class-validator';

export class CreateResultadoDto {
  @ApiProperty({ example: 1, description: 'ID del partido' })
  @IsInt({ message: 'partidoId debe ser un número entero' })
  @IsPositive()
  partidoId: number;

  @ApiProperty({ example: 3 })
  @IsInt({ message: 'puntajeLocal debe ser un número entero' })
  @Min(0, { message: 'El puntaje no puede ser negativo' })
  puntajeLocal: number;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'puntajeVisitante debe ser un número entero' })
  @Min(0, { message: 'El puntaje no puede ser negativo' })
  puntajeVisitante: number;

  // Temporal: cuando exista el login, se obtendrá del token del administrador
  @ApiProperty({ example: 1, description: 'ID del administrador que registra' })
  @IsInt({ message: 'registradoPorId debe ser un número entero' })
  @IsPositive()
  registradoPorId: number;
}
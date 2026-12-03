
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsInt,
  IsOptional,
  IsEnum,
} from 'class-validator';

import { EstadoEquipo } from '../entities/equipo.entity.js';

export class ActualizarEquipoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre?: string;

  @IsOptional()
  @IsInt()
  capitanId?: number;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  juegoPreferido?: string;

  @IsOptional()
  @IsEnum(EstadoEquipo)
  estado?: EstadoEquipo;
}

import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsInt,
  IsOptional,
} from 'class-validator';

export class CrearEquipoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre: string;

  @IsInt()
  capitanId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  juegoPreferido: string;
}
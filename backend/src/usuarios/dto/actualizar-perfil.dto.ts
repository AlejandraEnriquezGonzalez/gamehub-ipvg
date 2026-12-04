
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

export class ActualizarPerfilDto {
  @ApiPropertyOptional({ example: 'Alejandra Enríquez' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  nombre?: string;

  @ApiPropertyOptional({ example: 'alejandra01' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  alias?: string;

  @ApiPropertyOptional({ example: 'alejandra@example.com' })
  @IsOptional()
  @IsEmail()
  @MaxLength(150)
  correo?: string;
}

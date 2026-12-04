import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class AgregarIntegranteDto {
  @ApiProperty({ example: 'adminprueba' })
  @IsString()
  @IsNotEmpty({ message: 'El alias es obligatorio' })
  @MaxLength(50)
  alias: string;
}
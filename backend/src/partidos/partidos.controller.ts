import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SoloAdmin } from '../common/decorators/solo-admin.decorator.js';
import { CreatePartidoDto } from './dto/create-partido.dto.js';
import { FiltroPartidosDto } from './dto/filtro-partidos.dto.js';
import { UpdatePartidoDto } from './dto/update-partido.dto.js';
import { PartidosService } from './partidos.service.js';

@ApiTags('Partidos')
@Controller('partidos')
export class PartidosController {
  constructor(private readonly partidosService: PartidosService) {}

  @Post()
  @SoloAdmin()
  @ApiOperation({ summary: 'Programar un partido (Administrador)' })
  @ApiResponse({ status: 201, description: 'Partido programado' })
  @ApiResponse({
    status: 400,
    description: 'Equipos iguales, no inscritos o torneo no disponible',
  })
  @ApiResponse({ status: 404, description: 'Torneo no existe' })
  create(@Body() dto: CreatePartidoDto) {
    return this.partidosService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Calendario de partidos con filtros' })
  findAll(@Query() filtros: FiltroPartidosDto) {
    return this.partidosService.findAll(filtros);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un partido' })
  @ApiResponse({ status: 404, description: 'Partido no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.partidosService.findOne(id);
  }

  @Patch(':id')
  @SoloAdmin()
  @ApiOperation({ summary: 'Reprogramar o actualizar un partido (Administrador)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePartidoDto) {
    return this.partidosService.update(id, dto);
  }

  @Delete(':id')
  @SoloAdmin()
  @ApiOperation({ summary: 'Eliminar un partido (Administrador)' })
  @ApiResponse({ status: 409, description: 'El partido ya tiene resultado' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.partidosService.remove(id);
  }
}
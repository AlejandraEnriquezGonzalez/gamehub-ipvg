import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateResultadoDto } from './dto/create-resultado.dto.js';
import { FiltroResultadosDto } from './dto/filtro-resultados.dto.js';
import { UpdateResultadoDto } from './dto/update-resultado.dto.js';
import { ResultadosService } from './resultados.service.js';

@ApiTags('Resultados')
@Controller('resultados')
export class ResultadosController {
  constructor(private readonly resultadosService: ResultadosService) {}

  @Post()
  @ApiOperation({ summary: 'Registrar resultado oficial (Administrador)' })
  @ApiResponse({ status: 201, description: 'Resultado registrado' })
  @ApiResponse({ status: 400, description: 'Empate no permitido o partido cancelado' })
  @ApiResponse({ status: 403, description: 'El usuario no es administrador' })
  @ApiResponse({ status: 404, description: 'Partido o usuario no existe' })
  @ApiResponse({ status: 409, description: 'El partido ya tiene resultado' })
  create(@Body() dto: CreateResultadoDto) {
    return this.resultadosService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar resultados (filtrar por torneo)' })
  findAll(@Query() filtros: FiltroResultadosDto) {
    return this.resultadosService.findAll(filtros);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un resultado' })
  @ApiResponse({ status: 404, description: 'Resultado no encontrado' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.resultadosService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Corregir puntajes de un resultado (Administrador)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateResultadoDto) {
    return this.resultadosService.update(id, dto);
  }
}
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  ParseIntPipe,
  Patch,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import type { Request } from 'express';

import { EquiposService } from './equipos.service.js';
import { CrearEquipoDto } from './dto/crear-equipo.dto.js';
import { ActualizarEquipoDto } from './dto/actualizar-equipo.dto.js';
import { AgregarIntegranteDto } from './dto/agregar-integrante.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';

@ApiTags('Equipos')
@ApiBearerAuth()
@Controller('equipos')
@UseGuards(JwtAuthGuard)
export class EquiposController {
  constructor(private readonly equiposService: EquiposService) {}

  @Post()
  crear(@Body() crearEquipoDto: CrearEquipoDto, @Req() request: Request) {
    return this.equiposService.crear(crearEquipoDto, (request as any).user);
  }

  @Get()
  listar() {
    return this.equiposService.listar();
  }

  @Get(':id')
  buscarPorId(@Param('id', ParseIntPipe) id: number) {
    return this.equiposService.buscarPorId(id);
  }

  @Patch(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() actualizarEquipoDto: ActualizarEquipoDto,
    @Req() request: Request,
  ) {
    return this.equiposService.actualizar(
      id,
      actualizarEquipoDto,
      (request as any).user,
    );
  }

  @Post(':id/integrantes')
  agregarIntegrante(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AgregarIntegranteDto,
    @Req() request: Request,
  ) {
    return this.equiposService.agregarIntegrante(
      id,
      dto.alias,
      (request as any).user,
    );
  }

  @Delete(':id/integrantes/:usuarioId')
  quitarIntegrante(
    @Param('id', ParseIntPipe) id: number,
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Req() request: Request,
  ) {
    return this.equiposService.quitarIntegrante(
      id,
      usuarioId,
      (request as any).user,
    );
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number, @Req() request: Request) {
    return this.equiposService.eliminar(id, (request as any).user);
  }
}
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Equipo } from '../equipos/entities/equipo.entity.js';
import {
  EstadoInscripcion,
  Inscripcion,
} from '../inscripciones/entities/inscripcion.entity.js';
import { EstadoPartido } from '../partidos/entities/partido.entity.js';
import { Resultado } from '../resultados/entities/resultado.entity.js';
import { Torneo } from '../torneos/entities/torneo.entity.js';

const PUNTOS_VICTORIA = 3;
const PUNTOS_EMPATE = 1;

export interface FilaRanking {
  equipoId: number;
  equipo: string;
  jugados: number;
  ganados: number;
  empatados: number;
  perdidos: number;
  puntosFavor: number;
  puntosContra: number;
  diferencia: number;
  puntos: number;
}

@Injectable()
export class RankingService {
  constructor(
    @InjectRepository(Torneo)
    private readonly torneosRepository: Repository<Torneo>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionesRepository: Repository<Inscripcion>,
    @InjectRepository(Resultado)
    private readonly resultadosRepository: Repository<Resultado>,
  ) {}

  async obtenerRanking(torneoId: number) {
    const torneo = await this.torneosRepository.findOneBy({ id: torneoId });
    if (!torneo) {
      throw new NotFoundException(`El torneo con id ${torneoId} no existe`);
    }

    // Todos los equipos aceptados aparecen, aunque no hayan jugado
    const inscripciones = await this.inscripcionesRepository.find({
      where: {
        torneo: { id: torneoId },
        estado: EstadoInscripcion.ACEPTADA,
      },
      relations: { equipo: true },
    });

    // Solo cuentan los resultados de partidos finalizados de este torneo
    const resultados = await this.resultadosRepository.find({
      where: {
        partido: {
          torneo: { id: torneoId },
          estado: EstadoPartido.FINALIZADO,
        },
      },
      relations: { partido: { equipoLocal: true, equipoVisitante: true } },
    });

    const tabla = new Map<number, FilaRanking>();
    for (const inscripcion of inscripciones) {
      this.obtenerFila(tabla, inscripcion.equipo);
    }

    for (const resultado of resultados) {
      const { equipoLocal, equipoVisitante } = resultado.partido;
      this.sumarPartido(
        this.obtenerFila(tabla, equipoLocal),
        resultado.puntajeLocal,
        resultado.puntajeVisitante,
      );
      this.sumarPartido(
        this.obtenerFila(tabla, equipoVisitante),
        resultado.puntajeVisitante,
        resultado.puntajeLocal,
      );
    }

    const posiciones = [...tabla.values()]
      .sort(
        (a, b) =>
          b.puntos - a.puntos ||
          b.diferencia - a.diferencia ||
          b.puntosFavor - a.puntosFavor ||
          a.equipo.localeCompare(b.equipo),
      )
      .map((fila, indice) => ({ posicion: indice + 1, ...fila }));

    return {
      torneo: {
        id: torneo.id,
        nombre: torneo.nombre,
        modalidad: torneo.modalidad,
      },
      posiciones,
    };
  }

  // Devuelve la fila del equipo y la crea en cero si todavía no existe
  private obtenerFila(
    tabla: Map<number, FilaRanking>,
    equipo: Equipo,
  ): FilaRanking {
    let fila = tabla.get(equipo.id);
    if (!fila) {
      fila = {
        equipoId: equipo.id,
        equipo: equipo.nombre,
        jugados: 0,
        ganados: 0,
        empatados: 0,
        perdidos: 0,
        puntosFavor: 0,
        puntosContra: 0,
        diferencia: 0,
        puntos: 0,
      };
      tabla.set(equipo.id, fila);
    }
    return fila;
  }

  private sumarPartido(fila: FilaRanking, favor: number, contra: number) {
    fila.jugados += 1;
    fila.puntosFavor += favor;
    fila.puntosContra += contra;
    fila.diferencia = fila.puntosFavor - fila.puntosContra;

    if (favor > contra) {
      fila.ganados += 1;
      fila.puntos += PUNTOS_VICTORIA;
    } else if (favor === contra) {
      fila.empatados += 1;
      fila.puntos += PUNTOS_EMPATE;
    } else {
      fila.perdidos += 1;
    }
  }
}
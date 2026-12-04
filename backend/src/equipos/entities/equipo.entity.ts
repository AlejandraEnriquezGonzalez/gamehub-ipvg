import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  ManyToMany,
  OneToMany,
  JoinColumn,
  JoinTable,
} from 'typeorm';

import { Usuario } from '../../usuarios/entities/usuario.entity.js';
import { Inscripcion } from '../../inscripciones/entities/inscripcion.entity.js';

export enum EstadoEquipo {
  ACTIVO = 'activo',
  INACTIVO = 'inactivo',
}

@Entity('equipos')
export class Equipo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  nombre: string;

  @ManyToOne(() => Usuario)
  @JoinColumn({ name: 'capitanId' })
  capitan: Usuario;

  // Un equipo tiene varios integrantes y un usuario puede estar en varios
  @ManyToMany(() => Usuario)
  @JoinTable({
    name: 'equipo_integrantes',
    joinColumn: { name: 'equipoId' },
    inverseJoinColumn: { name: 'usuarioId' },
  })
  integrantes: Usuario[];

  @Column({ type: 'varchar', length: 100 })
  juegoPreferido: string;

  @Column({
    type: 'enum',
    enum: EstadoEquipo,
    default: EstadoEquipo.ACTIVO,
  })
  estado: EstadoEquipo;

  @OneToMany(() => Inscripcion, (inscripcion) => inscripcion.equipo)
  inscripciones: Inscripcion[];
}
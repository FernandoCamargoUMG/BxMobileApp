// Tipos para la base de datos

export interface Jugador {
    id: number;
    nombre: string;
    edad: number;
    puntos: number;
}

export interface Blade {
    id: number;
    nombre: string;
}

export interface BladeCX {
    id: number;
    nombre: string;
}

export interface AssistBlade {
    id: number;
    nombre: string;
}

export interface Rachet {
    id: number;
    nombre: string;
}

export interface Bit {
    id: number;
    nombre: string;
}

export interface LockChip {
    id: number;
    nombre: string;
}

export interface Combo {
    id: number;
    nombre: string;
    jugador_id: number;
    blade_id: number;
    blade_cx_id: number;
    assist_blade_id: number;
    rachet_id: number;
    bit_id: number;
    lock_chip_id: number;
}

export interface ComboConDetalles extends Combo {
    jugador_nombre?: string;
    blade_nombre?: string;
    blade_cx_nombre?: string;
    assist_blade_nombre?: string;
    rachet_nombre?: string;
    bit_nombre?: string;
    lock_chip_nombre?: string;
}

export interface Partida {
    id: number;
    fecha: string;
    jugador1_id: number;
    jugador2_id: number;
    jugador1_puntos: number | null;
    jugador2_puntos: number | null;
}

export interface PartidaConDetalles extends Partida {
    jugador1_nombre?: string;
    jugador2_nombre?: string;
}

export type ResultadoPartida = 'victoria_j1' | 'victoria_j2' | 'empate';

export type DatabaseError = Error;

import { getDatabase } from './database.service';
import type { PartidaConDetalles, Jugador } from '../types/database';

export const obtenerPartidas = async (): Promise<PartidaConDetalles[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql(`
            SELECT 
                p.*,
                j1.nombre as jugador1_nombre,
                j2.nombre as jugador2_nombre
            FROM partidas p
            LEFT JOIN jugadores j1 ON p.jugador1_id = j1.id
            LEFT JOIN jugadores j2 ON p.jugador2_id = j2.id
            ORDER BY p.fecha DESC
        `);
        
        const partidas: PartidaConDetalles[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            partidas.push(results.rows.item(i));
        }
        return partidas;
    } catch (error) {
        console.error('Error al obtener partidas:', error);
        throw error;
    }
};

export const obtenerJugadoresParaPartida = async (): Promise<Jugador[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql('SELECT * FROM jugadores ORDER BY nombre');
        
        const items: Jugador[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            items.push(results.rows.item(i));
        }
        return items;
    } catch (error) {
        console.error('Error al obtener jugadores:', error);
        throw error;
    }
};

export const agregarPartida = async (
    fecha: string,
    jugador1Id: number,
    jugador2Id: number
): Promise<boolean> => {
    try {
        const database = await getDatabase();
        await database.executeSql(
            `INSERT INTO partidas (fecha, jugador1_id, jugador2_id, jugador1_puntos, jugador2_puntos) 
             VALUES (?, ?, ?, NULL, NULL)`,
            [fecha, jugador1Id, jugador2Id]
        );
        return true;
    } catch (error) {
        console.error('Error al agregar partida:', error);
        throw error;
    }
};

export const registrarResultado = async (
    partidaId: number,
    resultado: 'victoria_j1' | 'victoria_j2' | 'empate'
): Promise<boolean> => {
    try {
        const database = await getDatabase();
        
        // Obtener datos de la partida
        const [partidaResult] = await database.executeSql(
            'SELECT jugador1_id, jugador2_id FROM partidas WHERE id = ?',
            [partidaId]
        );
        
        if (partidaResult.rows.length === 0) {
            throw new Error('Partida no encontrada');
        }
        
        const { jugador1_id, jugador2_id } = partidaResult.rows.item(0);
        
        // Calcular puntos según resultado
        let j1Puntos = 0;
        let j2Puntos = 0;
        let puntosAgregar1 = 0;
        let puntosAgregar2 = 0;
        
        if (resultado === 'victoria_j1') {
            j1Puntos = 3;
            j2Puntos = 1;
            puntosAgregar1 = 3;
            puntosAgregar2 = 1;
        } else if (resultado === 'victoria_j2') {
            j1Puntos = 1;
            j2Puntos = 3;
            puntosAgregar1 = 1;
            puntosAgregar2 = 3;
        } else {
            // empate
            j1Puntos = 1;
            j2Puntos = 1;
            puntosAgregar1 = 1;
            puntosAgregar2 = 1;
        }
        
        // Actualizar puntos de la partida
        await database.executeSql(
            'UPDATE partidas SET jugador1_puntos = ?, jugador2_puntos = ? WHERE id = ?',
            [j1Puntos, j2Puntos, partidaId]
        );
        
        // Actualizar puntos en perfiles de jugadores
        await database.executeSql(
            'UPDATE jugadores SET puntos = puntos + ? WHERE id = ?',
            [puntosAgregar1, jugador1_id]
        );
        
        await database.executeSql(
            'UPDATE jugadores SET puntos = puntos + ? WHERE id = ?',
            [puntosAgregar2, jugador2_id]
        );
        
        return true;
    } catch (error) {
        console.error('Error al registrar resultado:', error);
        throw error;
    }
};

export const eliminarPartida = async (id: number): Promise<boolean> => {
    try {
        const database = await getDatabase();
        await database.executeSql('DELETE FROM partidas WHERE id = ?', [id]);
        return true;
    } catch (error) {
        console.error('Error al eliminar partida:', error);
        throw error;
    }
};

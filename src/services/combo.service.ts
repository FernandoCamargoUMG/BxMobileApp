import { getDatabase } from './database.service';
import type {
    Combo,
    ComboConDetalles,
    Blade,
    BladeCX,
    AssistBlade,
    Rachet,
    Bit,
    LockChip,
    Jugador,
} from '../types/database';

// ========== OBTENER LISTAS PARA DROPDOWNS ==========

export const obtenerBlades = async (): Promise<Blade[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql('SELECT * FROM blades ORDER BY nombre');
        
        const items: Blade[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            items.push(results.rows.item(i));
        }
        return items;
    } catch (error) {
        console.error('Error al obtener blades:', error);
        throw error;
    }
};

export const obtenerBladesCX = async (): Promise<BladeCX[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql('SELECT * FROM blades_cx ORDER BY nombre');
        
        const items: BladeCX[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            items.push(results.rows.item(i));
        }
        return items;
    } catch (error) {
        console.error('Error al obtener blades CX:', error);
        throw error;
    }
};

export const obtenerAssistBlades = async (): Promise<AssistBlade[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql('SELECT * FROM assist_blades ORDER BY nombre');
        
        const items: AssistBlade[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            items.push(results.rows.item(i));
        }
        return items;
    } catch (error) {
        console.error('Error al obtener assist blades:', error);
        throw error;
    }
};

export const obtenerRachets = async (): Promise<Rachet[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql('SELECT * FROM rachets ORDER BY nombre');
        
        const items: Rachet[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            items.push(results.rows.item(i));
        }
        return items;
    } catch (error) {
        console.error('Error al obtener rachets:', error);
        throw error;
    }
};

export const obtenerBits = async (): Promise<Bit[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql('SELECT * FROM bits ORDER BY nombre');
        
        const items: Bit[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            items.push(results.rows.item(i));
        }
        return items;
    } catch (error) {
        console.error('Error al obtener bits:', error);
        throw error;
    }
};

export const obtenerLockChips = async (): Promise<LockChip[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql('SELECT * FROM lock_chips ORDER BY nombre');
        
        const items: LockChip[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            items.push(results.rows.item(i));
        }
        return items;
    } catch (error) {
        console.error('Error al obtener lock chips:', error);
        throw error;
    }
};

export const obtenerJugadoresParaCombo = async (): Promise<Jugador[]> => {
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

// ========== CRUD DE COMBOS ==========

export const obtenerCombos = async (): Promise<ComboConDetalles[]> => {
    try {
        const database = await getDatabase();
        const [results] = await database.executeSql(`
            SELECT 
                c.*,
                j.nombre as jugador_nombre,
                b.nombre as blade_nombre,
                bc.nombre as blade_cx_nombre,
                ab.nombre as assist_blade_nombre,
                r.nombre as rachet_nombre,
                bit.nombre as bit_nombre,
                lc.nombre as lock_chip_nombre
            FROM combos c
            LEFT JOIN jugadores j ON c.jugador_id = j.id
            LEFT JOIN blades b ON c.blade_id = b.id
            LEFT JOIN blades_cx bc ON c.blade_cx_id = bc.id
            LEFT JOIN assist_blades ab ON c.assist_blade_id = ab.id
            LEFT JOIN rachets r ON c.rachet_id = r.id
            LEFT JOIN bits bit ON c.bit_id = bit.id
            LEFT JOIN lock_chips lc ON c.lock_chip_id = lc.id
            ORDER BY c.nombre
        `);
        
        const combos: ComboConDetalles[] = [];
        for (let i = 0; i < results.rows.length; i++) {
            combos.push(results.rows.item(i));
        }
        return combos;
    } catch (error) {
        console.error('Error al obtener combos:', error);
        throw error;
    }
};

export const agregarCombo = async (
    nombre: string,
    jugadorId: number,
    bladeId: number | null,
    bladeCxId: number | null,
    assistBladeId: number | null,
    rachetId: number | null,
    bitId: number | null,
    lockChipId: number | null
): Promise<boolean> => {
    try {
        const database = await getDatabase();
        await database.executeSql(
            `INSERT INTO combos (nombre, jugador_id, blade_id, blade_cx_id, assist_blade_id, rachet_id, bit_id, lock_chip_id) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [nombre, jugadorId, bladeId, bladeCxId, assistBladeId, rachetId, bitId, lockChipId]
        );
        return true;
    } catch (error) {
        console.error('Error al agregar combo:', error);
        throw error;
    }
};

export const actualizarCombo = async (
    id: number,
    nombre: string,
    jugadorId: number,
    bladeId: number | null,
    bladeCxId: number | null,
    assistBladeId: number | null,
    rachetId: number | null,
    bitId: number | null,
    lockChipId: number | null
): Promise<boolean> => {
    try {
        const database = await getDatabase();
        await database.executeSql(
            `UPDATE combos 
             SET nombre = ?, jugador_id = ?, blade_id = ?, blade_cx_id = ?, 
                 assist_blade_id = ?, rachet_id = ?, bit_id = ?, lock_chip_id = ?
             WHERE id = ?`,
            [nombre, jugadorId, bladeId, bladeCxId, assistBladeId, rachetId, bitId, lockChipId, id]
        );
        return true;
    } catch (error) {
        console.error('Error al actualizar combo:', error);
        throw error;
    }
};

export const eliminarCombo = async (id: number): Promise<boolean> => {
    try {
        const database = await getDatabase();
        await database.executeSql('DELETE FROM combos WHERE id = ?', [id]);
        return true;
    } catch (error) {
        console.error('Error al eliminar combo:', error);
        throw error;
    }
};

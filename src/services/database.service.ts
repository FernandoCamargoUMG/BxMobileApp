import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';
import { Jugador } from '../types/database';
import { DATABASE_CONFIG } from '../constants/theme';

SQLite.DEBUG(false);
SQLite.enablePromise(true);

let db: SQLiteDatabase | null = null;

/**
 * Obtiene la conexión a la base de datos SQLite
 * Implementa el patrón Singleton para mantener una única instancia
 */
export const getDatabase = async (): Promise<SQLiteDatabase> => {
  if (db) {
    return db;
  }
  
  db = await SQLite.openDatabase({
    name: DATABASE_CONFIG.name,
    location: DATABASE_CONFIG.location,
    createFromLocation: DATABASE_CONFIG.createFromLocation,
  });
  
  return db;
};

// Obtener todos los jugadores
export const obtenerJugadores = async (): Promise<Jugador[]> => {
  try {
    const database = await getDatabase();
    const [results] = await database.executeSql('SELECT * FROM jugadores ORDER BY nombre');
    
    const jugadores: Jugador[] = [];
    for (let i = 0; i < results.rows.length; i++) {
      jugadores.push(results.rows.item(i));
    }
    
    return jugadores;
  } catch (error) {
    console.error('Error al obtener jugadores:', error);
    throw error;
  }
};

// Agregar un nuevo jugador
export const agregarJugador = async (
  nombre: string,
  edad: number,
  puntos: number = 0
): Promise<boolean> => {
  try {
    const database = await getDatabase();
    await database.executeSql(
      'INSERT INTO jugadores (nombre, edad, puntos) VALUES (?, ?, ?)',
      [nombre, edad, puntos]
    );
    return true;
  } catch (error) {
    console.error('Error al agregar jugador:', error);
    throw error;
  }
};

// Actualizar un jugador
export const actualizarJugador = async (
  id: number,
  nombre: string,
  edad: number,
  puntos: number
): Promise<boolean> => {
  try {
    const database = await getDatabase();
    await database.executeSql(
      'UPDATE jugadores SET nombre = ?, edad = ?, puntos = ? WHERE id = ?',
      [nombre, edad, puntos, id]
    );
    return true;
  } catch (error) {
    console.error('Error al actualizar jugador:', error);
    throw error;
  }
};

// Eliminar un jugador
export const eliminarJugador = async (id: number): Promise<boolean> => {
  try {
    const database = await getDatabase();
    await database.executeSql('DELETE FROM jugadores WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error al eliminar jugador:', error);
    throw error;
  }
};

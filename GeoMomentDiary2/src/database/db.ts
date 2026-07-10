import * as SQLite from 'expo-sqlite';
import { Moment, MomentInput } from '../types';

let db: SQLite.SQLiteDatabase | undefined;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('geo_moment_diary.db');
  }
  return db;
}

export async function initDB(): Promise<void> {
  const database = await getDb();
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS momen (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      judul TEXT NOT NULL,
      isi_catatan TEXT,
      tanggal TEXT NOT NULL,
      foto_path TEXT,
      latitude REAL,
      longitude REAL
    );
  `);
}

export async function addMoment(input: MomentInput): Promise<number> {
  const database = await getDb();
  const result = await database.runAsync(
    `INSERT INTO momen (judul, isi_catatan, tanggal, foto_path, latitude, longitude)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [
      input.judul,
      input.isiCatatan,
      input.tanggal ?? '',
      input.fotoPath,
      input.latitude,
      input.longitude,
    ]
  );
  return result.lastInsertRowId;
}

export async function getAllMoments(): Promise<Moment[]> {
  const database = await getDb();
  return await database.getAllAsync<Moment>('SELECT * FROM momen ORDER BY id DESC;');
}

export async function getMomentById(id: number): Promise<Moment | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<Moment>(
    'SELECT * FROM momen WHERE id = ?;',
    [id]
  );
  return row ?? null;
}

export async function updateMoment(id: number, input: MomentInput): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `UPDATE momen
     SET judul = ?, isi_catatan = ?, tanggal = ?, foto_path = ?, latitude = ?, longitude = ?
     WHERE id = ?;`,
    [
      input.judul,
      input.isiCatatan,
      input.tanggal ?? '',
      input.fotoPath,
      input.latitude,
      input.longitude,
      id,
    ]
  );
}

export async function deleteMoment(id: number): Promise<void> {
  const database = await getDb();
  await database.runAsync('DELETE FROM momen WHERE id = ?;', [id]);
}
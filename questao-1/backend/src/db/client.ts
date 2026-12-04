import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';

const migrationsFolder = path.join(import.meta.dirname, '../../drizzle');

export function openDatabase(file: string) {
  const sqlite = new Database(file);
  // WAL: leituras não esperam escritas. busy_timeout: espera até 5s em vez de falhar com "database is locked".
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('busy_timeout = 5000');

  const db = drizzle(sqlite);
  migrate(db, { migrationsFolder });
  return db;
}

export type Db = ReturnType<typeof openDatabase>;

import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { SCHEMA_SQL } from './schema';
import { seedDatabase } from './seed';

export type Row = Record<string, unknown>;

let connection: Database.Database | null = null;
let connectionFile: string | null = null;

export function databasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim();
  if (configured) return path.resolve(configured);
  return path.join(process.cwd(), 'data', 'ibsam.db');
}

export function getDb(): Database.Database {
  const file = databasePath();
  if (connection && connectionFile === file) return connection;

  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.exec(SCHEMA_SQL);

  connection = db;
  connectionFile = file;
  seedDatabase(db);
  return db;
}

export function all<T = Row>(sql: string, params: unknown[] = []): T[] {
  return getDb().prepare(sql).all(...(params as never[])) as T[];
}

export function get<T = Row>(sql: string, params: unknown[] = []): T | undefined {
  return getDb().prepare(sql).get(...(params as never[])) as T | undefined;
}

export function run(sql: string, params: unknown[] = []) {
  return getDb().prepare(sql).run(...(params as never[]));
}

export function transaction<T>(fn: (db: Database.Database) => T): T {
  const db = getDb();
  const wrapped = db.transaction(fn);
  return wrapped(db);
}

export function count(table: string, where = '1=1', params: unknown[] = []): number {
  const row = get<{ c: number }>(`SELECT COUNT(*) AS c FROM ${table} WHERE ${where}`, params);
  return row?.c ?? 0;
}

/** Test helper: closes the cached connection so a fresh database can be used. */
export function closeDb() {
  connection?.close();
  connection = null;
  connectionFile = null;
}

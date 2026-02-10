import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';

export function initDatabase(dbPath: string): Database.Database {
  const db = new Database(dbPath);

  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');

  // Read and execute schema
  const schemaPath = join(__dirname, '../../database/schema.sql');
  try {
    const schema = readFileSync(schemaPath, 'utf-8');
    db.exec(schema);
  } catch (error) {
    console.error('Failed to load database schema:', error);
    throw error;
  }

  return db;
}

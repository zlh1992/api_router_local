import { Database } from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { createHash } from 'crypto';
import { ApiKey } from '../types';

export class ApiKeyModel {
  constructor(private db: Database, private salt: string) {}

  create(name: string): ApiKey {
    const id = uuidv4();
    const apiKey = `sk-${uuidv4()}`;
    const keyHash = this.hashApiKey(apiKey);
    const now = new Date();

    const stmt = this.db.prepare(`
      INSERT INTO api_keys (id, key_hash, name, enabled, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(id, keyHash, name, 1, now.toISOString());

    return {
      id,
      key_hash: keyHash,
      key: apiKey, // Only return on creation
      name,
      enabled: true,
      created_at: now,
    };
  }

  findById(id: string): ApiKey | undefined {
    const stmt = this.db.prepare('SELECT * FROM api_keys WHERE id = ?');
    const row = stmt.get(id) as any;
    if (!row) return undefined;

    return this.mapRowToApiKey(row);
  }

  findAll(): ApiKey[] {
    const stmt = this.db.prepare('SELECT * FROM api_keys');
    const rows = stmt.all() as any[];
    return rows.map(row => this.mapRowToApiKey(row));
  }

  validate(apiKey: string): ApiKey | undefined {
    const keyHash = this.hashApiKey(apiKey);
    const stmt = this.db.prepare('SELECT * FROM api_keys WHERE key_hash = ? AND enabled = 1');
    const row = stmt.get(keyHash) as any;
    if (!row) return undefined;

    return this.mapRowToApiKey(row);
  }

  delete(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM api_keys WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  revoke(id: string): ApiKey | undefined {
    const stmt = this.db.prepare(`
      UPDATE api_keys SET enabled = 0, revoked_at = ? WHERE id = ?
    `);
    const now = new Date().toISOString();
    stmt.run(now, id);

    return this.findById(id);
  }

  private hashApiKey(apiKey: string): string {
    return createHash('sha256').update(apiKey + this.salt).digest('hex');
  }

  private mapRowToApiKey(row: any): ApiKey {
    return {
      id: row.id,
      key_hash: row.key_hash,
      name: row.name,
      enabled: row.enabled === 1,
      created_at: new Date(row.created_at),
      revoked_at: row.revoked_at ? new Date(row.revoked_at) : undefined,
    };
  }
}

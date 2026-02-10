import { Database } from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { ProviderConfig } from '../types';

export class ProviderModel {
  constructor(private db: Database) {}

  create(data: Omit<ProviderConfig, 'id' | 'created_at' | 'updated_at'>): ProviderConfig {
    const id = uuidv4();
    const now = new Date();

    const stmt = this.db.prepare(`
      INSERT INTO providers (id, name, type, api_key, api_url, weight, enabled, models, rate_limit, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      data.name,
      data.type,
      data.api_key,
      data.api_url,
      data.weight,
      data.enabled ? 1 : 0,
      JSON.stringify(data.models),
      data.rate_limit || null,
      now.toISOString(),
      now.toISOString()
    );

    return { ...data, id, created_at: now, updated_at: now };
  }

  findById(id: string): ProviderConfig | undefined {
    const stmt = this.db.prepare('SELECT * FROM providers WHERE id = ?');
    const row = stmt.get(id) as any;
    if (!row) return undefined;

    return this.mapRowToProvider(row);
  }

  findAll(): ProviderConfig[] {
    const stmt = this.db.prepare('SELECT * FROM providers');
    const rows = stmt.all() as any[];
    return rows.map(row => this.mapRowToProvider(row));
  }

  findEnabled(): ProviderConfig[] {
    const stmt = this.db.prepare('SELECT * FROM providers WHERE enabled = 1');
    const rows = stmt.all() as any[];
    return rows.map(row => this.mapRowToProvider(row));
  }

  update(id: string, data: Partial<Omit<ProviderConfig, 'id' | 'created_at' | 'updated_at'>>): ProviderConfig | undefined {
    const existing = this.findById(id);
    if (!existing) return undefined;

    const updates: string[] = [];
    const values: any[] = [];

    if (data.name !== undefined) { updates.push('name = ?'); values.push(data.name); }
    if (data.type !== undefined) { updates.push('type = ?'); values.push(data.type); }
    if (data.api_key !== undefined) { updates.push('api_key = ?'); values.push(data.api_key); }
    if (data.api_url !== undefined) { updates.push('api_url = ?'); values.push(data.api_url); }
    if (data.weight !== undefined) { updates.push('weight = ?'); values.push(data.weight); }
    if (data.enabled !== undefined) { updates.push('enabled = ?'); values.push(data.enabled ? 1 : 0); }
    if (data.models !== undefined) { updates.push('models = ?'); values.push(JSON.stringify(data.models)); }
    if (data.rate_limit !== undefined) { updates.push('rate_limit = ?'); values.push(data.rate_limit || null); }

    updates.push('updated_at = ?');
    values.push(new Date().toISOString());
    values.push(id);

    const stmt = this.db.prepare(`UPDATE providers SET ${updates.join(', ')} WHERE id = ?`);
    stmt.run(...values);

    return this.findById(id);
  }

  delete(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM providers WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  }

  setEnabled(id: string, enabled: boolean): ProviderConfig | undefined {
    return this.update(id, { enabled });
  }

  private mapRowToProvider(row: any): ProviderConfig {
    return {
      id: row.id,
      name: row.name,
      type: row.type,
      api_key: row.api_key,
      api_url: row.api_url,
      weight: row.weight,
      enabled: row.enabled === 1,
      models: row.models ? JSON.parse(row.models) : [],
      rate_limit: row.rate_limit,
      created_at: new Date(row.created_at),
      updated_at: new Date(row.updated_at),
    };
  }
}

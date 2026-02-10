import { Database } from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { UsageRecord } from '../types';

export class UsageModel {
  constructor(private db: Database) {}

  create(data: Omit<UsageRecord, 'id' | 'timestamp'>): UsageRecord {
    const id = uuidv4();
    const now = new Date();

    const stmt = this.db.prepare(`
      INSERT INTO usage_records (id, timestamp, provider_id, provider_type, model, prompt_tokens, completion_tokens, total_tokens, success, error_message, latency_ms, api_key_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      now.toISOString(),
      data.provider_id,
      data.provider_type,
      data.model,
      data.prompt_tokens,
      data.completion_tokens,
      data.total_tokens,
      data.success ? 1 : 0,
      data.error_message || null,
      data.latency_ms,
      data.api_key_id || null
    );

    return { ...data, id, timestamp: now };
  }

  findByProviderId(providerId: string, limit: number = 100): UsageRecord[] {
    const stmt = this.db.prepare('SELECT * FROM usage_records WHERE provider_id = ? ORDER BY timestamp DESC LIMIT ?');
    const rows = stmt.all(providerId, limit) as any[];
    return rows.map(row => this.mapRowToUsageRecord(row));
  }

  findByApiKey(apiKeyId: string, limit: number = 100): UsageRecord[] {
    const stmt = this.db.prepare('SELECT * FROM usage_records WHERE api_key_id = ? ORDER BY timestamp DESC LIMIT ?');
    const rows = stmt.all(apiKeyId, limit) as any[];
    return rows.map(row => this.mapRowToUsageRecord(row));
  }

  findByDateRange(startDate: Date, endDate: Date): UsageRecord[] {
    const stmt = this.db.prepare(`
      SELECT * FROM usage_records
      WHERE timestamp BETWEEN ? AND ?
      ORDER BY timestamp DESC
    `);
    const rows = stmt.all(startDate.toISOString(), endDate.toISOString()) as any[];
    return rows.map(row => this.mapRowToUsageRecord(row));
  }

  getAggregatedByProviderType(startDate: Date, endDate: Date): Array<{ provider_type: string; requests: number; success: number; total_tokens: number; avg_latency: number }> {
    const stmt = this.db.prepare(`
      SELECT
        provider_type,
        COUNT(*) as requests,
        SUM(CASE WHEN success = 1 THEN 1 ELSE 0 END) as success,
        SUM(total_tokens) as total_tokens,
        AVG(latency_ms) as avg_latency
      FROM usage_records
      WHERE timestamp BETWEEN ? AND ?
      GROUP BY provider_type
    `);
    return stmt.all(startDate.toISOString(), endDate.toISOString()) as any[];
  }

  getAggregatedByModel(startDate: Date, endDate: Date): Array<{ model: string; requests: number; total_tokens: number }> {
    const stmt = this.db.prepare(`
      SELECT
        model,
        COUNT(*) as requests,
        SUM(total_tokens) as total_tokens
      FROM usage_records
      WHERE timestamp BETWEEN ? AND ?
      GROUP BY model
      ORDER BY requests DESC
    `);
    return stmt.all(startDate.toISOString(), endDate.toISOString()) as any[];
  }

  private mapRowToUsageRecord(row: any): UsageRecord {
    return {
      id: row.id,
      timestamp: new Date(row.timestamp),
      provider_id: row.provider_id,
      provider_type: row.provider_type,
      model: row.model,
      prompt_tokens: row.prompt_tokens,
      completion_tokens: row.completion_tokens,
      total_tokens: row.total_tokens,
      success: row.success === 1,
      error_message: row.error_message,
      latency_ms: row.latency_ms,
      api_key_id: row.api_key_id,
    };
  }
}

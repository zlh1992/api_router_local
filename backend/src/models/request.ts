import { Database } from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { RequestLog } from '../types';

export class RequestLogModel {
  constructor(private db: Database) {}

  create(data: Omit<RequestLog, 'id' | 'timestamp'>): RequestLog {
    const id = uuidv4();
    const now = new Date();

    const stmt = this.db.prepare(`
      INSERT INTO request_logs (id, timestamp, provider_id, request_body, response_summary, status_code, error_message, latency_ms, api_key_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      now.toISOString(),
      data.provider_id,
      data.request_body || null,
      data.response_summary || null,
      data.status_code || null,
      data.error_message || null,
      data.latency_ms || null,
      data.api_key_id || null
    );

    return { ...data, id, timestamp: now };
  }

  findByProviderId(providerId: string, limit: number = 50, offset: number = 0): RequestLog[] {
    const stmt = this.db.prepare(`
      SELECT * FROM request_logs
      WHERE provider_id = ?
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `);
    const rows = stmt.all(providerId, limit, offset) as any[];
    return rows.map(row => this.mapRowToRequestLog(row));
  }

  findByApiKey(apiKeyId: string, limit: number = 50, offset: number = 0): RequestLog[] {
    const stmt = this.db.prepare(`
      SELECT * FROM request_logs
      WHERE api_key_id = ?
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `);
    const rows = stmt.all(apiKeyId, limit, offset) as any[];
    return rows.map(row => this.mapRowToRequestLog(row));
  }

  findAll(limit: number = 100, offset: number = 0): RequestLog[] {
    const stmt = this.db.prepare(`
      SELECT * FROM request_logs
      ORDER BY timestamp DESC
      LIMIT ? OFFSET ?
    `);
    const rows = stmt.all(limit, offset) as any[];
    return rows.map(row => this.mapRowToRequestLog(row));
  }

  private mapRowToRequestLog(row: any): RequestLog {
    return {
      id: row.id,
      timestamp: new Date(row.timestamp),
      provider_id: row.provider_id,
      request_body: row.request_body,
      response_summary: row.response_summary,
      status_code: row.status_code,
      error_message: row.error_message,
      latency_ms: row.latency_ms,
      api_key_id: row.api_key_id,
    };
  }
}

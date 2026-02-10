export type ProviderType = 'google' | 'zhipu' | 'minimax' | 'volcengine' | 'anthropic' | 'qwen' | 'openai-compatible';

export interface ProviderConfig {
  id: string;
  name: string;
  type: ProviderType;
  api_key: string;
  api_url: string;
  weight: number;
  enabled: boolean;
  models: string[];
  rate_limit?: number;
  created_at: Date;
  updated_at: Date;
}

export interface ApiKey {
  id: string;
  key_hash: string;
  name: string;
  enabled: boolean;
  created_at: Date;
  revoked_at?: Date;
}

export interface UsageRecord {
  id: string;
  timestamp: Date;
  provider_id: string;
  provider_type: string;
  model: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  success: boolean;
  error_message?: string;
  latency_ms: number;
  api_key_id?: string;
}

export interface RequestLog {
  id: string;
  timestamp: Date;
  provider_id: string;
  request_body?: string;
  response_summary?: string;
  status_code?: number;
  error_message?: string;
  latency_ms?: number;
  api_key_id?: string;
}

export interface GlobalConfig {
  key: string;
  value: string;
  updated_at: Date;
}

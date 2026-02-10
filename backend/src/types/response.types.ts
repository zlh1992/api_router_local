export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface StatsOverview {
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  total_tokens: number;
  average_latency_ms: number;
  active_providers: number;
  active_api_keys: number;
}

export interface ProviderStats {
  provider_id: string;
  provider_type: string;
  name: string;
  requests: number;
  success_rate: number;
  total_tokens: number;
  average_latency_ms: number;
}

export interface UsageStats {
  timestamp: Date;
  provider_type: string;
  model: string;
  tokens: number;
  requests: number;
}

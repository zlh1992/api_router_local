import api from './index';

export interface Overview {
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  total_tokens: number;
  average_latency_ms: number;
  active_providers: number;
  active_api_keys: number;
}

export interface UsageRecord {
  id: string;
  timestamp: string;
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

export interface ProviderStats {
  provider_id: string;
  provider_type: string;
  name: string;
  requests: number;
  success_rate: number;
  total_tokens: number;
  average_latency_ms: number;
}

export interface RequestLog {
  id: string;
  timestamp: string;
  provider_id: string;
  request_body?: string;
  response_summary?: string;
  status_code?: number;
  error_message?: string;
  latency_ms?: number;
  api_key_id?: string;
}

export const statsApi = {
  // Get overview stats
  getOverview: () => api.get<{ data: Overview }>('/stats/overview'),

  // Get usage records
  getUsage: (params?: {
    start_date?: string;
    end_date?: string;
    provider_id?: string;
    limit?: number;
    offset?: number;
  }) => api.get<{ data: UsageRecord[]; total: number }>('/stats/usage', { params }),

  // Get stats by provider
  getByProvider: (params?: { start_date?: string; end_date?: string }) =>
    api.get<{ data: ProviderStats[] }>('/stats/by-provider', { params }),

  // Get request logs
  getRequestLogs: (params?: {
    provider_id?: string;
    api_key_id?: string;
    limit?: number;
    offset?: number;
  }) => api.get<{ data: RequestLog[]; total: number }>('/stats/requests', { params }),
};

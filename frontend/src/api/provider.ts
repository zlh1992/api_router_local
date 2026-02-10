import api from './index';

export interface Provider {
  id: string;
  name: string;
  type: string;
  api_key: string;
  api_url: string;
  weight: number;
  enabled: boolean;
  models: string[];
  rate_limit?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateProviderData {
  name: string;
  type: string;
  api_key: string;
  api_url?: string;
  weight?: number;
  models?: string[];
  rate_limit?: number;
}

export interface UpdateProviderData {
  name?: string;
  api_key?: string;
  api_url?: string;
  weight?: number;
  enabled?: boolean;
  models?: string[];
  rate_limit?: number;
}

export const providerApi = {
  // Get all providers
  getAll: () => api.get<{ data: Provider[] }>('/providers'),

  // Get single provider
  getById: (id: string) => api.get<{ data: Provider }>(`/providers/${id}`),

  // Create provider
  create: (data: CreateProviderData) => api.post<{ data: Provider }>('/providers', data),

  // Update provider
  update: (id: string, data: UpdateProviderData) => api.put<{ data: Provider }>(`/providers/${id}`, data),

  // Delete provider
  delete: (id: string) => api.delete(`/providers/${id}`),

  // Toggle provider enabled status
  toggle: (id: string, enabled: boolean) =>
    api.patch<{ data: Provider }>(`/providers/${id}/toggle`, { enabled }),

  // Test provider connection
  test: (id: string) => api.post<{ data: { success: boolean; latency: number; error?: string } }>(`/providers/${id}/test`),
};

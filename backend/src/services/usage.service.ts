import { UsageModel, RequestLogModel } from '../models';
import { UsageRecord, ProviderStats, StatsOverview } from '../types';

export class UsageService {
  constructor(
    private usageModel: UsageModel,
    private requestLogModel: RequestLogModel
  ) {}

  recordUsage(data: {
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
  }): UsageRecord {
    return this.usageModel.create(data);
  }

  recordRequestLog(data: {
    provider_id: string;
    request_body?: string;
    response_summary?: string;
    status_code?: number;
    error_message?: string;
    latency_ms?: number;
    api_key_id?: string;
  }) {
    return this.requestLogModel.create(data);
  }

  getOverview(): StatsOverview {
    const allUsage = this.usageModel.findByDateRange(
      new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      new Date()
    );

    const totalRequests = allUsage.length;
    const successfulRequests = allUsage.filter(u => u.success).length;
    const failedRequests = totalRequests - successfulRequests;
    const totalTokens = allUsage.reduce((sum, u) => sum + u.total_tokens, 0);
    const averageLatency = totalRequests > 0
      ? Math.round(allUsage.reduce((sum, u) => sum + u.latency_ms, 0) / totalRequests)
      : 0;

    return {
      total_requests: totalRequests,
      successful_requests: successfulRequests,
      failed_requests: failedRequests,
      total_tokens,
      average_latency_ms: averageLatency,
      active_providers: 0, // Would need provider model
      active_api_keys: 0, // Would need API key model
    };
  }

  getProviderStats(startDate: Date, endDate: Date): ProviderStats[] {
    const aggregated = this.usageModel.getAggregatedByProviderType(startDate, endDate);

    return aggregated.map(stat => ({
      provider_id: stat.provider_type,
      provider_type: stat.provider_type,
      name: stat.provider_type,
      requests: stat.requests,
      success_rate: stat.requests > 0 ? Math.round((stat.success / stat.requests) * 100) : 0,
      total_tokens: stat.total_tokens,
      average_latency_ms: Math.round(stat.avg_latency || 0),
    }));
  }

  getUsageByDateRange(startDate: Date, endDate: Date): UsageRecord[] {
    return this.usageModel.findByDateRange(startDate, endDate);
  }

  getUsageByProvider(providerId: string, limit: number = 100): UsageRecord[] {
    return this.usageModel.findByProviderId(providerId, limit);
  }

  getUsageByApiKey(apiKeyId: string, limit: number = 100): UsageRecord[] {
    return this.usageModel.findByApiKey(apiKeyId, limit);
  }

  getRequestLogs(limit: number = 100, offset: number = 0) {
    return this.requestLogModel.findAll(limit, offset);
  }

  getRequestLogsByProvider(providerId: string, limit: number = 50, offset: number = 0) {
    return this.requestLogModel.findByProviderId(providerId, limit, offset);
  }

  getRequestLogsByApiKey(apiKeyId: string, limit: number = 50, offset: number = 0) {
    return this.requestLogModel.findByApiKey(apiKeyId, limit, offset);
  }
}

import { defineStore } from 'pinia';
import { ref } from 'vue';
import { statsApi, Overview, UsageRecord, ProviderStats, RequestLog } from '@/api/stats';
import { ElMessage } from 'element-plus';

export const useUsageStore = defineStore('usage', () => {
  const overview = ref<Overview | null>(null);
  const usageRecords = ref<UsageRecord[]>([]);
  const providerStats = ref<ProviderStats[]>([]);
  const requestLogs = ref<RequestLog[]>([]);
  const loading = ref(false);

  async function fetchOverview() {
    loading.value = true;
    try {
      const response = await statsApi.getOverview();
      overview.value = response.data.data;
    } catch (error: any) {
      ElMessage.error('获取概览统计失败: ' + (error.response?.data?.error || error.message));
    } finally {
      loading.value = false;
    }
  }

  async function fetchUsage(params?: {
    start_date?: string;
    end_date?: string;
    provider_id?: string;
    limit?: number;
    offset?: number;
  }) {
    loading.value = true;
    try {
      const response = await statsApi.getUsage(params);
      usageRecords.value = response.data.data;
      return response.data.total;
    } catch (error: any) {
      ElMessage.error('获取用量统计失败: ' + (error.response?.data?.error || error.message));
      return 0;
    } finally {
      loading.value = false;
    }
  }

  async function fetchProviderStats(params?: { start_date?: string; end_date?: string }) {
    loading.value = true;
    try {
      const response = await statsApi.getByProvider(params);
      providerStats.value = response.data.data;
    } catch (error: any) {
      ElMessage.error('获取 Provider 统计失败: ' + (error.response?.data?.error || error.message));
    } finally {
      loading.value = false;
    }
  }

  async function fetchRequestLogs(params?: {
    provider_id?: string;
    api_key_id?: string;
    limit?: number;
    offset?: number;
  }) {
    loading.value = true;
    try {
      const response = await statsApi.getRequestLogs(params);
      requestLogs.value = response.data.data;
      return response.data.total;
    } catch (error: any) {
      ElMessage.error('获取请求日志失败: ' + (error.response?.data?.error || error.message));
      return 0;
    } finally {
      loading.value = false;
    }
  }

  return {
    overview,
    usageRecords,
    providerStats,
    requestLogs,
    loading,
    fetchOverview,
    fetchUsage,
    fetchProviderStats,
    fetchRequestLogs,
  };
});

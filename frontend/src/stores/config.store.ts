import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '@/api/index';
import { ElMessage } from 'element-plus';

export interface ApiKey {
  id: string;
  key_hash: string;
  name: string;
  enabled: boolean;
  created_at: string;
  revoked_at?: string;
  key?: string; // Only present when creating
}

export const useConfigStore = defineStore('config', () => {
  const apiKeys = ref<ApiKey[]>([]);
  const loading = ref(false);

  async function fetchApiKeys() {
    loading.value = true;
    try {
      const response = await api.get<{ data: ApiKey[] }>('/keys');
      apiKeys.value = response.data.data;
    } catch (error: any) {
      ElMessage.error('获取 API Key 列表失败: ' + (error.response?.data?.error || error.message));
    } finally {
      loading.value = false;
    }
  }

  async function createApiKey(name: string) {
    try {
      const response = await api.post<{ data: ApiKey }>('/keys', { name });
      apiKeys.value.push(response.data.data);
      ElMessage.success('API Key 创建成功');
      return response.data.data;
    } catch (error: any) {
      ElMessage.error('创建 API Key 失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  async function deleteApiKey(id: string) {
    try {
      await api.delete(`/keys/${id}`);
      apiKeys.value = apiKeys.value.filter(k => k.id !== id);
      ElMessage.success('API Key 删除成功');
    } catch (error: any) {
      ElMessage.error('删除 API Key 失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  async function revokeApiKey(id: string) {
    try {
      const response = await api.patch<{ data: ApiKey }>(`/keys/${id}/revoke`);
      const index = apiKeys.value.findIndex(k => k.id === id);
      if (index !== -1) {
        apiKeys.value[index] = response.data.data;
      }
      ElMessage.success('API Key 已撤销');
    } catch (error: any) {
      ElMessage.error('撤销 API Key 失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  return {
    apiKeys,
    loading,
    fetchApiKeys,
    createApiKey,
    deleteApiKey,
    revokeApiKey,
  };
});

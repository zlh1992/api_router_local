import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { providerApi, Provider, CreateProviderData, UpdateProviderData } from '@/api/provider';
import { ElMessage } from 'element-plus';

export const useProviderStore = defineStore('provider', () => {
  const providers = ref<Provider[]>([]);
  const loading = ref(false);

  const enabledProviders = computed(() =>
    providers.value.filter(p => p.enabled)
  );

  const providersByType = computed(() => {
    const grouped: Record<string, Provider[]> = {};
    providers.value.forEach(p => {
      if (!grouped[p.type]) {
        grouped[p.type] = [];
      }
      grouped[p.type].push(p);
    });
    return grouped;
  });

  async function fetchProviders() {
    loading.value = true;
    try {
      const response = await providerApi.getAll();
      providers.value = response.data.data;
    } catch (error: any) {
      ElMessage.error('获取 Provider 列表失败: ' + (error.response?.data?.error || error.message));
    } finally {
      loading.value = false;
    }
  }

  async function createProvider(data: CreateProviderData) {
    try {
      const response = await providerApi.create(data);
      providers.value.push(response.data.data);
      ElMessage.success('Provider 创建成功');
      return response.data.data;
    } catch (error: any) {
      ElMessage.error('创建 Provider 失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  async function updateProvider(id: string, data: UpdateProviderData) {
    try {
      const response = await providerApi.update(id, data);
      const index = providers.value.findIndex(p => p.id === id);
      if (index !== -1) {
        providers.value[index] = response.data.data;
      }
      ElMessage.success('Provider 更新成功');
      return response.data.data;
    } catch (error: any) {
      ElMessage.error('更新 Provider 失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  async function deleteProvider(id: string) {
    try {
      await providerApi.delete(id);
      providers.value = providers.value.filter(p => p.id !== id);
      ElMessage.success('Provider 删除成功');
    } catch (error: any) {
      ElMessage.error('删除 Provider 失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  async function toggleProvider(id: string, enabled: boolean) {
    try {
      const response = await providerApi.toggle(id, enabled);
      const index = providers.value.findIndex(p => p.id === id);
      if (index !== -1) {
        providers.value[index] = response.data.data;
      }
      ElMessage.success(`Provider 已${enabled ? '启用' : '禁用'}`);
    } catch (error: any) {
      ElMessage.error('切换 Provider 状态失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  async function testProvider(id: string) {
    try {
      const response = await providerApi.test(id);
      if (response.data.data.success) {
        ElMessage.success(`Provider 测试成功，延迟: ${response.data.data.latency}ms`);
      } else {
        ElMessage.error(`Provider 测试失败: ${response.data.data.error}`);
      }
      return response.data.data;
    } catch (error: any) {
      ElMessage.error('测试 Provider 失败: ' + (error.response?.data?.error || error.message));
      throw error;
    }
  }

  return {
    providers,
    loading,
    enabledProviders,
    providersByType,
    fetchProviders,
    createProvider,
    updateProvider,
    deleteProvider,
    toggleProvider,
    testProvider,
  };
});

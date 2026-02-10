<template>
  <div class="providers">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>Provider 管理</span>
          <el-button type="primary" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            添加 Provider
          </el-button>
        </div>
      </template>

      <el-table
        :data="providerStore.providers"
        :loading="providerStore.loading"
        stripe
      >
        <el-table-column prop="name" label="名称" width="200" />
        <el-table-column prop="type" label="类型" width="150" />
        <el-table-column prop="api_url" label="API URL" min-width="250" show-overflow-tooltip />
        <el-table-column prop="weight" label="权重" width="120">
          <template #default="{ row }">
            <el-slider
              :model-value="row.weight"
              :min="1"
              :max="100"
              size="small"
              @change="(val: number) => handleWeightChange(row.id, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              :model-value="row.enabled"
              @change="(val: boolean) => handleToggle(row.id, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              size="small"
              @click="handleTest(row.id)"
            >
              测试
            </el-button>
            <el-button
              link
              type="primary"
              size="small"
              @click="showEditDialog(row)"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              size="small"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <ProviderConfig
      v-model="dialogVisible"
      :provider="editingProvider"
      @success="handleConfigSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { ElMessageBox, type ElMessageBoxOptions } from 'element-plus';
import { useProviderStore, type Provider } from '@/stores';
import ProviderConfig from '@/components/ProviderConfig.vue';

const providerStore = useProviderStore();

const dialogVisible = ref(false);
const editingProvider = ref<Provider | null>(null);

async function showCreateDialog() {
  editingProvider.value = null;
  dialogVisible.value = true;
}

function showEditDialog(provider: Provider) {
  editingProvider.value = provider;
  dialogVisible.value = true;
}

async function handleWeightChange(id: string, weight: number) {
  await providerStore.updateProvider(id, { weight });
}

async function handleToggle(id: string, enabled: boolean) {
  await providerStore.toggleProvider(id, enabled);
}

async function handleTest(id: string) {
  await providerStore.testProvider(id);
}

async function handleDelete(provider: Provider) {
  try {
    await ElMessageBox.confirm(
      `确定要删除 Provider "${provider.name}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      } as ElMessageBoxOptions
    );
    await providerStore.deleteProvider(provider.id);
  } catch (error) {
    // User cancelled
  }
}

function handleConfigSuccess() {
  providerStore.fetchProviders();
}
</script>

<style scoped>
.providers {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

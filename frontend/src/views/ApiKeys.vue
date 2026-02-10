<template>
  <div class="api-keys">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>API Key 管理</span>
          <el-button type="primary" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            生成 API Key
          </el-button>
        </div>
      </template>

      <el-table
        :data="configStore.apiKeys"
        :loading="configStore.loading"
        stripe
      >
        <el-table-column prop="name" label="名称" width="200" />
        <el-table-column label="API Key" min-width="300">
          <template #default="{ row }">
            <ApiKeyDisplay v-if="row.key" :api-key="row.key" />
            <span v-else class="text-muted">无法显示（已生成）</span>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'info'">
              {{ row.enabled ? '启用' : '已撤销' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.enabled"
              link
              type="warning"
              size="small"
              @click="handleRevoke(row)"
            >
              撤销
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

    <el-dialog
      v-model="createDialogVisible"
      title="生成 API Key"
      width="500px"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入 API Key 名称" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleCreate">
          生成
        </el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="keyDialogVisible"
      title="API Key 生成成功"
      width="600px"
    >
      <el-alert
        title="请妥善保管您的 API Key"
        type="warning"
        :closable="false"
        class="mb-2"
      >
        此 API Key 仅显示一次，请立即复制保存。
      </el-alert>

      <el-input
        :model-value="generatedKey"
        readonly
        type="textarea"
        :rows="3"
        class="mb-2"
      />

      <template #footer>
        <el-button @click="keyDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="copyKey">
          <el-icon><DocumentCopy /></el-icon>
          复制 API Key
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { Plus, DocumentCopy } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, type ElMessageBoxOptions, type FormInstance } from 'element-plus';
import { useConfigStore } from '@/stores';
import ApiKeyDisplay from '@/components/ApiKeyDisplay.vue';

const configStore = useConfigStore();

const createDialogVisible = ref(false);
const keyDialogVisible = ref(false);
const loading = ref(false);
const generatedKey = ref('');
const formRef = ref<FormInstance>();

const form = reactive({
  name: '',
});

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
}

function showCreateDialog() {
  form.name = '';
  createDialogVisible.value = true;
}

async function handleCreate() {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;
    try {
      const result = await configStore.createApiKey(form.name);
      generatedKey.value = result.key || '';
      createDialogVisible.value = false;
      keyDialogVisible.value = true;
    } finally {
      loading.value = false;
    }
  });
}

async function copyKey() {
  try {
    await navigator.clipboard.writeText(generatedKey.value);
    ElMessage.success('API Key 已复制到剪贴板');
    keyDialogVisible.value = false;
  } catch (error) {
    ElMessage.error('复制失败，请手动复制');
  }
}

async function handleRevoke(apiKey: any) {
  try {
    await ElMessageBox.confirm(
      `确定要撤销 API Key "${apiKey.name}" 吗？`,
      '确认撤销',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      } as ElMessageBoxOptions
    );
    await configStore.revokeApiKey(apiKey.id);
  } catch (error) {
    // User cancelled
  }
}

async function handleDelete(apiKey: any) {
  try {
    await ElMessageBox.confirm(
      `确定要删除 API Key "${apiKey.name}" 吗？此操作不可恢复。`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      } as ElMessageBoxOptions
    );
    await configStore.deleteApiKey(apiKey.id);
  } catch (error) {
    // User cancelled
  }
}

// Load API keys on mount
configStore.fetchApiKeys();
</script>

<style scoped>
.api-keys {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-muted {
  color: #909399;
}
</style>

<template>
  <div class="request-log">
    <el-table
      :data="logs"
      :loading="loading"
      stripe
      style="width: 100%"
      @row-click="handleRowClick"
    >
      <el-table-column prop="timestamp" label="时间" width="180">
        <template #default="{ row }">
          {{ formatDate(row.timestamp) }}
        </template>
      </el-table-column>
      <el-table-column prop="provider_type" label="Provider" width="120" />
      <el-table-column prop="status_code" label="状态码" width="100">
        <template #default="{ row }">
          <el-tag
            :type="getStatusCodeType(row.status_code)"
            size="small"
          >
            {{ row.status_code || '-' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="latency_ms" label="延迟" width="100">
        <template #default="{ row }">
          {{ row.latency_ms ? `${row.latency_ms}ms` : '-' }}
        </template>
      </el-table-column>
      <el-table-column prop="response_summary" label="响应摘要" show-overflow-tooltip />
      <el-table-column prop="error_message" label="错误" show-overflow-tooltip>
        <template #default="{ row }">
          <span v-if="row.error_message" style="color: #f56c6c">{{ row.error_message }}</span>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :total="total"
      layout="total, prev, pager, next, jumper"
      @current-change="handlePageChange"
      class="mt-3"
    />

    <el-dialog
      v-model="detailDialogVisible"
      title="请求详情"
      width="700px"
    >
      <el-descriptions :column="1" border>
        <el-descriptions-item label="时间">
          {{ formatDate(selectedLog?.timestamp) }}
        </el-descriptions-item>
        <el-descriptions-item label="Provider ID">
          {{ selectedLog?.provider_id }}
        </el-descriptions-item>
        <el-descriptions-item label="状态码">
          {{ selectedLog?.status_code }}
        </el-descriptions-item>
        <el-descriptions-item label="延迟">
          {{ selectedLog?.latency_ms }}ms
        </el-descriptions-item>
        <el-descriptions-item label="请求体">
          <pre class="json-display">{{ selectedLog?.request_body }}</pre>
        </el-descriptions-item>
        <el-descriptions-item label="响应摘要">
          <pre class="json-display">{{ selectedLog?.response_summary }}</pre>
        </el-descriptions-item>
        <el-descriptions-item v-if="selectedLog?.error_message" label="错误信息">
          <span style="color: #f56c6c">{{ selectedLog.error_message }}</span>
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { RequestLog } from '@/api/stats';

interface Props {
  logs: RequestLog[];
  loading?: boolean;
  total?: number;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  total: 0,
});

const emit = defineEmits<{
  'page-change': [page: number];
}>();

const currentPage = ref(1);
const pageSize = ref(20);
const detailDialogVisible = ref(false);
const selectedLog = ref<RequestLog | null>(null);

watch(() => props.total, () => {
  currentPage.value = 1;
});

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN');
}

function getStatusCodeType(statusCode?: number) {
  if (!statusCode) return 'info';
  if (statusCode >= 200 && statusCode < 300) return 'success';
  if (statusCode >= 400 && statusCode < 500) return 'warning';
  return 'danger';
}

function handleRowClick(row: RequestLog) {
  selectedLog.value = row;
  detailDialogVisible.value = true;
}

function handlePageChange(page: number) {
  emit('page-change', page);
}
</script>

<style scoped>
.json-display {
  max-height: 300px;
  overflow-y: auto;
  font-size: 12px;
  background: #f5f7fa;
  padding: 10px;
  border-radius: 4px;
}
</style>

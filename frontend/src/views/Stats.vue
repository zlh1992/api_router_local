<template>
  <div class="stats">
    <el-row :gutter="20" class="mb-3">
      <el-col :span="8">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>时间范围</span>
            </div>
          </template>
          <el-date-picker
            v-model="dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DDTHH:mm:ss"
            @change="handleDateChange"
            style="width: 100%"
          />
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>统计概览</span>
            </div>
          </template>
          <el-row :gutter="16">
            <el-col :span="6">
              <div class="mini-stat">
                <div class="mini-stat-label">总请求</div>
                <div class="mini-stat-value">{{ totalRequests }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="mini-stat">
                <div class="mini-stat-label">成功率</div>
                <div class="mini-stat-value">{{ successRate }}%</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="mini-stat">
                <div class="mini-stat-label">总 Token</div>
                <div class="mini-stat-value">{{ formatTokens(totalTokens) }}</div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="mini-stat">
                <div class="mini-stat-label">平均延迟</div>
                <div class="mini-stat-value">{{ avgLatency }}ms</div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mb-3">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>请求趋势</span>
            </div>
          </template>
          <StatsChart
            :chart-data="trendChartData"
            chart-type="line"
            title="请求数量"
          />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Provider 对比</span>
            </div>
          </template>
          <StatsChart
            :chart-data="providerChartData"
            chart-type="bar"
            title="Token 消耗"
          />
        </el-card>
      </el-col>
    </el-row>

    <el-card>
      <template #header>
        <div class="card-header">
          <span>请求日志</span>
          <el-button
            link
            type="primary"
            @click="fetchLogs"
          >
            刷新
          </el-button>
        </div>
      </template>
      <RequestLog
        :logs="usageStore.requestLogs"
        :loading="usageStore.loading"
        :total="totalLogs"
        @page-change="handlePageChange"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useUsageStore } from '@/stores';
import StatsChart from '@/components/StatsChart.vue';
import RequestLog from '@/components/RequestLog.vue';

const usageStore = useUsageStore();

const dateRange = ref<[string, string]>([
  new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  new Date().toISOString().slice(0, 16),
]);

const totalLogs = ref(0);
const currentPage = ref(1);

const totalRequests = computed(() => {
  return usageStore.usageRecords.length;
});

const successRate = computed(() => {
  const total = totalRequests.value;
  if (total === 0) return 0;
  const successful = usageStore.usageRecords.filter(r => r.success).length;
  return Math.round((successful / total) * 100);
});

const totalTokens = computed(() => {
  return usageStore.usageRecords.reduce((sum, r) => sum + r.total_tokens, 0);
});

const avgLatency = computed(() => {
  const total = totalRequests.value;
  if (total === 0) return 0;
  const sum = usageStore.usageRecords.reduce((acc, r) => acc + r.latency_ms, 0);
  return Math.round(sum / total);
});

const trendChartData = computed(() => {
  // Group by hour for last 24 hours
  const hourly: Record<string, number> = {};
  const now = Date.now();
  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now - i * 60 * 60 * 1000);
    const key = hour.getHours().toString().padStart(2, '0') + ':00';
    hourly[key] = 0;
  }

  usageStore.usageRecords.forEach(record => {
    const date = new Date(record.timestamp);
    const key = date.getHours().toString().padStart(2, '0') + ':00';
    if (hourly[key] !== undefined) {
      hourly[key]++;
    }
  });

  return {
    labels: Object.keys(hourly),
    values: Object.values(hourly),
  };
});

const providerChartData = computed(() => {
  const stats = usageStore.providerStats;
  return {
    labels: stats.map(s => s.name),
    values: stats.map(s => s.total_tokens),
  };
});

function formatTokens(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

function handleDateChange() {
  currentPage.value = 1;
  fetchUsage();
  fetchLogs();
}

async function fetchUsage() {
  await usageStore.fetchUsage({
    start_date: dateRange.value[0],
    end_date: dateRange.value[1],
    limit: 1000,
  });
  await usageStore.fetchProviderStats({
    start_date: dateRange.value[0],
    end_date: dateRange.value[1],
  });
}

async function fetchLogs() {
  totalLogs.value = await usageStore.fetchRequestLogs({
    limit: 20,
    offset: (currentPage.value - 1) * 20,
  });
}

function handlePageChange(page: number) {
  currentPage.value = page;
  fetchLogs();
}

onMounted(async () => {
  await fetchUsage();
  await fetchLogs();
});
</script>

<style scoped>
.stats {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mini-stat {
  text-align: center;
  padding: 16px 0;
}

.mini-stat-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.mini-stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #409eff;
}
</style>

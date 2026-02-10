<template>
  <div class="dashboard">
    <el-row :gutter="20" class="mb-3">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #409eff">
              <el-icon><DataAnalysis /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">总请求数</div>
              <div class="stat-value">{{ overview?.total_requests || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #67c23a">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">成功请求</div>
              <div class="stat-value">{{ overview?.successful_requests || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #f56c6c">
              <el-icon><CircleCloseFilled /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">失败请求</div>
              <div class="stat-value">{{ overview?.failed_requests || 0 }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" style="background: #e6a23c">
              <el-icon><Coin /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-label">总 Token 数</div>
              <div class="stat-value">{{ formatNumber(overview?.total_tokens || 0) }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Provider 使用情况</span>
            </div>
          </template>
          <StatsChart
            :chart-data="providerChartData"
            chart-type="pie"
            title="请求分布"
          />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>Provider 性能对比</span>
            </div>
          </template>
          <StatsChart
            :chart-data="performanceChartData"
            chart-type="bar"
            title="平均延迟"
          />
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="mt-3">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>活跃 Provider</span>
              <el-button type="primary" size="small" @click="$router.push('/providers')">
                管理 Provider
              </el-button>
            </div>
          </template>
          <div v-if="enabledProviders.length === 0" class="empty-state">
            <el-empty description="暂无启用的 Provider" />
          </div>
          <el-table v-else :data="enabledProviders" stripe>
            <el-table-column prop="name" label="名称" />
            <el-table-column prop="type" label="类型" width="150" />
            <el-table-column prop="weight" label="权重" width="100" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag type="success">启用</el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { DataAnalysis, SuccessFilled, CircleCloseFilled, Coin } from '@element-plus/icons-vue';
import { useProviderStore, useUsageStore } from '@/stores';
import StatsChart from '@/components/StatsChart.vue';

const providerStore = useProviderStore();
const usageStore = useUsageStore();

const overview = ref(usageStore.overview);

const enabledProviders = computed(() => providerStore.enabledProviders);

const providerChartData = computed(() => {
  const stats = usageStore.providerStats;
  return {
    labels: stats.map(s => s.name),
    values: stats.map(s => s.requests),
  };
});

const performanceChartData = computed(() => {
  const stats = usageStore.providerStats;
  return {
    labels: stats.map(s => s.name),
    values: stats.map(s => s.average_latency_ms),
  };
});

function formatNumber(num: number) {
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
  return num.toString();
}

onMounted(async () => {
  await Promise.all([
    providerStore.fetchProviders(),
    usageStore.fetchOverview(),
    usageStore.fetchProviderStats(),
  ]);
  overview.value = usageStore.overview;
});
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stat-card {
  cursor: default;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 24px;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.empty-state {
  padding: 40px 0;
}
</style>

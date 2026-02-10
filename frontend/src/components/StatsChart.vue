<template>
  <div ref="chartRef" class="stats-chart" style="width: 100%; height: 400px" />
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';
import * as echarts from 'echarts';

interface Props {
  chartData: any;
  chartType?: 'bar' | 'line' | 'pie';
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  chartType: 'bar',
  title: '',
});

const chartRef = ref<HTMLDivElement>();
let chart: echarts.ECharts | null = null;

function initChart() {
  if (!chartRef.value) return;

  chart = echarts.init(chartRef.value);
  updateChart();
}

function updateChart() {
  if (!chart) return;

  const option: echarts.EChartsOption = {
    title: {
      text: props.title,
      left: 'center',
    },
    tooltip: {
      trigger: props.chartType === 'pie' ? 'item' : 'axis',
    },
    xAxis: props.chartType !== 'pie' ? {
      type: 'category',
      data: props.chartData.labels,
    } : undefined,
    yAxis: props.chartType !== 'pie' ? {
      type: 'value',
    } : undefined,
    series: [
      {
        type: props.chartType,
        data: props.chartData.values,
        itemStyle: props.chartType === 'pie' ? {
          borderRadius: 10,
        } : undefined,
      },
    ],
  };

  chart.setOption(option);
}

function resizeChart() {
  chart?.resize();
}

onMounted(() => {
  initChart();
  window.addEventListener('resize', resizeChart);
});

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart);
  chart?.dispose();
});

watch(() => props.chartData, () => {
  updateChart();
}, { deep: true });

watch(() => props.chartType, () => {
  chart?.dispose();
  initChart();
});

defineExpose({
  resize: resizeChart,
});
</script>

<style scoped>
.stats-chart {
  width: 100%;
  height: 400px;
}
</style>

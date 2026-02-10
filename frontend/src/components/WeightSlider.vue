<template>
  <div class="weight-slider">
    <div class="weight-header">
      <span class="weight-label">{{ label }}</span>
      <span class="weight-value">{{ modelValue }}</span>
    </div>
    <el-slider
      v-model="localValue"
      :min="min"
      :max="max"
      :step="step"
      @change="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';

interface Props {
  modelValue: number;
  label?: string;
  min?: number;
  max?: number;
  step?: number;
}

const props = withDefaults(defineProps<Props>(), {
  label: '权重',
  min: 1,
  max: 100,
  step: 1,
});

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const localValue = ref(props.modelValue);

watch(() => props.modelValue, (value) => {
  localValue.value = value;
});

function handleChange(value: number) {
  emit('update:modelValue', value);
}
</script>

<style scoped>
.weight-slider {
  padding: 8px 0;
}

.weight-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
}

.weight-label {
  color: #606266;
}

.weight-value {
  font-weight: 600;
  color: #409eff;
}
</style>

<template>
  <div class="api-key-display">
    <el-input
      :model-value="maskedKey"
      readonly
      :type="visible ? 'text' : 'password'"
      placeholder="API Key"
    >
      <template #append>
        <el-button :icon="visible ? Hide : View" @click="toggleVisible" />
      </template>
    </el-input>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { Hide, View } from '@element-plus/icons-vue';

interface Props {
  apiKey?: string | null;
}

const props = defineProps<Props>();
const visible = ref(false);

const maskedKey = computed(() => {
  if (!props.apiKey) return '暂无 API Key';
  if (visible.value) return props.apiKey;
  return props.apiKey.substring(0, 8) + '...';
});

function toggleVisible() {
  visible.value = !visible.value;
}
</script>

<style scoped>
.api-key-display {
  max-width: 400px;
}
</style>

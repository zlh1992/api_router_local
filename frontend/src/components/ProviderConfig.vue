<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑 Provider' : '创建 Provider'"
    width="600px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入 Provider 名称" />
      </el-form-item>

      <el-form-item label="类型" prop="type">
        <el-select
          v-model="formData.type"
          placeholder="请选择 Provider 类型"
          style="width: 100%"
          @change="handleTypeChange"
        >
          <el-option label="Google Gemini" value="google" />
          <el-option label="智谱 GLM" value="zhipu" />
          <el-option label="MiniMax" value="minimax" />
          <el-option label="火山云 Seed" value="volcengine" />
          <el-option label="Claude (Anthropic)" value="anthropic" />
          <el-option label="阿里百炼 Qwen" value="qwen" />
          <el-option label="OpenAI Compatible" value="openai-compatible" />
        </el-select>
      </el-form-item>

      <el-form-item label="API Key" prop="api_key">
        <el-input
          v-model="formData.api_key"
          type="password"
          placeholder="请输入 API Key"
          show-password
        />
      </el-form-item>

      <el-form-item label="API URL" prop="api_url">
        <el-input v-model="formData.api_url" :placeholder="defaultUrl" />
      </el-form-item>

      <el-form-item label="权重" prop="weight">
        <el-slider v-model="formData.weight" :min="1" :max="100" show-input />
      </el-form-item>

      <el-form-item label="支持模型">
        <el-select
          v-model="formData.models"
          multiple
          filterable
          allow-create
          placeholder="请选择或输入模型名称"
          style="width: 100%"
        >
          <el-option
            v-for="model in availableModels"
            :key="model"
            :label="model"
            :value="model"
          />
        </el-select>
      </el-form-item>

      <el-form-item label="速率限制">
        <el-input-number
          v-model="formData.rate_limit"
          :min="0"
          placeholder="每分钟请求数"
          style="width: 100%"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        {{ isEdit ? '保存' : '创建' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { ElMessage, type FormInstance } from 'element-plus';
import { useProviderStore, type CreateProviderData, type UpdateProviderData, type Provider } from '@/stores';

interface Props {
  modelValue: boolean;
  provider?: Provider | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  success: [];
}>();

const providerStore = useProviderStore();
const formRef = ref<FormInstance>();
const loading = ref(false);

const isEdit = computed(() => !!props.provider);
const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const defaultUrl = ref('');
const availableModels = ref<string[]>([]);

const formData = ref<CreateProviderData>({
  name: '',
  type: 'google',
  api_key: '',
  api_url: '',
  weight: 10,
  models: [],
  rate_limit: undefined,
});

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }],
  api_key: [{ required: true, message: '请输入 API Key', trigger: 'blur' }],
};

const providerModels: Record<string, { url: string; models: string[] }> = {
  google: { url: 'https://generativelanguage.googleapis.com/v1beta', models: ['gemini-pro', 'gemini-pro-vision'] },
  zhipu: { url: 'https://open.bigmodel.cn/api/paas/v4', models: ['glm-4', 'glm-3-turbo', 'glm-4v'] },
  minimax: { url: 'https://api.minimax.chat/v1', models: ['abab5.5-chat', 'abab5.5s-chat'] },
  volcengine: { url: 'https://ark.cn-beijing.volces.com/api/v3', models: ['doubao-pro-32k', 'doubao-lite-32k'] },
  anthropic: { url: 'https://api.anthropic.com/v1', models: ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'] },
  qwen: { url: 'https://dashscope.aliyuncs.com/compatible-mode/v1', models: ['qwen-turbo', 'qwen-plus', 'qwen-max'] },
  'openai-compatible': { url: 'https://api.openai.com/v1', models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo-preview'] },
};

function handleTypeChange(type: string) {
  const config = providerModels[type];
  if (config) {
    defaultUrl.value = config.url;
    formData.value.api_url = config.url;
    availableModels.value = config.models;
  }
}

function resetForm() {
  formData.value = {
    name: '',
    type: 'google',
    api_key: '',
    api_url: '',
    weight: 10,
    models: [],
    rate_limit: undefined,
  };
  formRef.value?.resetFields();
  handleTypeChange('google');
}

watch(() => props.provider, (provider) => {
  if (provider) {
    formData.value = {
      name: provider.name,
      type: provider.type,
      api_key: '',
      api_url: provider.api_url,
      weight: provider.weight,
      models: provider.models,
      rate_limit: provider.rate_limit,
    };
    handleTypeChange(provider.type);
  } else {
    resetForm();
  }
}, { immediate: true });

async function handleSubmit() {
  if (!formRef.value) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;

    loading.value = true;
    try {
      if (isEdit.value && props.provider) {
        await providerStore.updateProvider(props.provider.id, formData.value as UpdateProviderData);
      } else {
        await providerStore.createProvider(formData.value);
      }
      emit('success');
      handleClose();
    } catch (error) {
      console.error('Submit failed:', error);
    } finally {
      loading.value = false;
    }
  });
}

function handleClose() {
  dialogVisible.value = false;
  resetForm();
}
</script>

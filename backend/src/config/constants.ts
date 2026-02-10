export const PROVIDER_CONFIGS = {
  google: {
    name: 'Google Gemini',
    defaultUrl: 'https://generativelanguage.googleapis.com/v1beta',
    models: ['gemini-pro', 'gemini-pro-vision'],
  },
  zhipu: {
    name: '智谱 GLM',
    defaultUrl: 'https://open.bigmodel.cn/api/paas/v4',
    models: ['glm-4', 'glm-3-turbo', 'glm-4v'],
  },
  minimax: {
    name: 'MiniMax',
    defaultUrl: 'https://api.minimax.chat/v1',
    models: ['abab5.5-chat', 'abab5.5s-chat'],
  },
  volcengine: {
    name: '火山云 Seed',
    defaultUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    models: ['doubao-pro-32k', 'doubao-lite-32k'],
  },
  anthropic: {
    name: 'Claude (Anthropic)',
    defaultUrl: 'https://api.anthropic.com/v1',
    models: ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
  },
  qwen: {
    name: '阿里百炼 Qwen',
    defaultUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: ['qwen-turbo', 'qwen-plus', 'qwen-max'],
  },
  'openai-compatible': {
    name: 'OpenAI Compatible',
    defaultUrl: 'https://api.openai.com/v1',
    models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo-preview'],
  },
} as const;

export const DEFAULT_WEIGHT = 10;

export const ANTHROPIC_VERSION = '2023-06-01';

export const RATE_LIMIT_WINDOW = 60000; // 1 minute in ms

export const MAX_RETRIES = 3;

export const RETRY_DELAY = 1000; // 1 second

export const REQUEST_TIMEOUT = 30000; // 30 seconds

export const STREAM_TIMEOUT = 60000; // 60 seconds

export const LOG_LEVELS = ['error', 'warn', 'info', 'debug'] as const;

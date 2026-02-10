import { BaseProviderAdapter } from './base';
import { GoogleGeminiAdapter } from './google';
import { ZhipuAdapter } from './zhipu';
import { MiniMaxAdapter } from './minimax';
import { VolcengineAdapter } from './volcengine';
import { AnthropicAdapter } from './anthropic';
import { QwenAdapter } from './qwen';
import { OpenAICompatibleAdapter } from './openai-compatible';
import { ProviderType, ProviderConfig } from '../types';

export function createProviderAdapter(provider: ProviderConfig): BaseProviderAdapter {
  switch (provider.type) {
    case 'google':
      return new GoogleGeminiAdapter(provider.api_key, provider.api_url);
    case 'zhipu':
      return new ZhipuAdapter(provider.api_key, provider.api_url);
    case 'minimax':
      // MiniMax requires group_id from api_key if needed, using api_key directly here
      const groupId = provider.api_key.split(':')[0] || '';
      return new MiniMaxAdapter(provider.api_key, groupId, provider.api_url);
    case 'volcengine':
      return new VolcengineAdapter(provider.api_key, provider.api_url);
    case 'anthropic':
      return new AnthropicAdapter(provider.api_key, provider.api_url);
    case 'qwen':
      return new QwenAdapter(provider.api_key, provider.api_url);
    case 'openai-compatible':
      return new OpenAICompatibleAdapter(provider.api_key, provider.api_url);
    default:
      throw new Error(`Unsupported provider type: ${provider.type}`);
  }
}

export {
  BaseProviderAdapter,
  BaseOpenAICompatibleAdapter,
  GoogleGeminiAdapter,
  ZhipuAdapter,
  MiniMaxAdapter,
  VolcengineAdapter,
  AnthropicAdapter,
  QwenAdapter,
  OpenAICompatibleAdapter,
};

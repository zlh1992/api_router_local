import { BaseOpenAICompatibleAdapter } from './base';
import { OpenAIRequest } from '../types';

export class QwenAdapter extends BaseOpenAICompatibleAdapter {
  constructor(private apiKey: string, private baseUrl: string = 'https://dashscope.aliyuncs.com/compatible-mode/v1') {
    super();
  }

  protected getEndpoint(model: string): string {
    return `${this.baseUrl}/chat/completions`;
  }

  protected getHeaders(req: OpenAIRequest): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
    };
  }

  protected getApiKey(): string {
    return this.apiKey;
  }

  protected getBaseUrl(): string {
    return this.baseUrl;
  }

  getModelName(originalModel: string): string {
    const modelMap: Record<string, string> = {
      'gpt-3.5-turbo': 'qwen-turbo',
      'gpt-4': 'qwen-plus',
      'qwen-turbo': 'qwen-turbo',
      'qwen-plus': 'qwen-plus',
      'qwen-max': 'qwen-max',
    };
    return modelMap[originalModel] || originalModel;
  }

  transformRequest(req: OpenAIRequest): import('../types').ProviderRequest {
    const mappedModel = this.getModelName(req.model);
    return super.transformRequest({ ...req, model: mappedModel });
  }
}

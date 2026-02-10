import { BaseOpenAICompatibleAdapter } from './base';
import { OpenAIRequest } from '../types';

export class ZhipuAdapter extends BaseOpenAICompatibleAdapter {
  constructor(private apiKey: string, private baseUrl: string = 'https://open.bigmodel.cn/api/paas/v4') {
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
      'gpt-3.5-turbo': 'glm-4',
      'gpt-4': 'glm-4',
      'glm-3-turbo': 'glm-3-turbo',
      'glm-4v': 'glm-4v',
    };
    return modelMap[originalModel] || originalModel;
  }

  transformRequest(req: OpenAIRequest): import('../types').ProviderRequest {
    // Ensure model is mapped
    const mappedModel = this.getModelName(req.model);
    return super.transformRequest({ ...req, model: mappedModel });
  }
}

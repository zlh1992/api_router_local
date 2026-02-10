import { BaseOpenAICompatibleAdapter } from './base';
import { OpenAIRequest } from '../types';

export class VolcengineAdapter extends BaseOpenAICompatibleAdapter {
  constructor(private apiKey: string, private baseUrl: string = 'https://ark.cn-beijing.volces.com/api/v3') {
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
      'gpt-3.5-turbo': 'doubao-pro-32k',
      'gpt-4': 'doubao-pro-32k',
      'doubao-pro-32k': 'doubao-pro-32k',
      'doubao-lite-32k': 'doubao-lite-32k',
    };
    return modelMap[originalModel] || originalModel;
  }

  transformRequest(req: OpenAIRequest): import('../types').ProviderRequest {
    const mappedModel = this.getModelName(req.model);
    return super.transformRequest({ ...req, model: mappedModel });
  }
}

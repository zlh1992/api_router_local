import { BaseOpenAICompatibleAdapter } from './base';
import { OpenAIRequest } from '../types';

export class OpenAICompatibleAdapter extends BaseOpenAICompatibleAdapter {
  constructor(private apiKey: string, private baseUrl: string = 'https://api.openai.com/v1') {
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
    // No model mapping needed for OpenAI-compatible providers
    return originalModel;
  }
}

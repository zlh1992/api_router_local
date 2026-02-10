import { BaseOpenAICompatibleAdapter } from './base';
import { OpenAIRequest } from '../types';

export class MiniMaxAdapter extends BaseOpenAICompatibleAdapter {
  constructor(private apiKey: string, private groupId: string, private baseUrl: string = 'https://api.minimax.chat/v1') {
    super();
  }

  protected getEndpoint(model: string): string {
    return `${this.baseUrl}/text/chatcompletion_v2`;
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
      'gpt-3.5-turbo': 'abab5.5-chat',
      'gpt-4': 'abab5.5-chat',
      'abab5.5-chat': 'abab5.5-chat',
      'abab5.5s-chat': 'abab5.5s-chat',
    };
    return modelMap[originalModel] || originalModel;
  }

  transformRequest(req: OpenAIRequest): import('../types').ProviderRequest {
    const mappedModel = this.getModelName(req.model);
    const body = {
      model: mappedModel,
      messages: req.messages,
      temperature: req.temperature,
      max_tokens: req.max_tokens,
      top_p: req.top_p,
      stream: req.stream,
      group_id: this.groupId,
    };

    return {
      url: this.getEndpoint(mappedModel),
      headers: this.getHeaders(req),
      body,
    };
  }
}

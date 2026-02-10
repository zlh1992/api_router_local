import { OpenAIRequest, OpenAIResponse, AnthropicRequest, AnthropicResponse, ProviderRequest, ProviderResponse } from '../types';

export abstract class BaseProviderAdapter {
  abstract transformRequest(req: OpenAIRequest | AnthropicRequest): ProviderRequest;
  abstract transformResponse(res: ProviderResponse): OpenAIResponse | AnthropicResponse;
  abstract supportsStreaming(): boolean;
  abstract transformStreamChunk(chunk: string): string | null;
  abstract extractTokenUsage(res: ProviderResponse): { prompt: number; completion: number };
  abstract getModelName(originalModel: string): string;
}

export abstract class BaseOpenAICompatibleAdapter extends BaseProviderAdapter {
  transformRequest(req: OpenAIRequest): ProviderRequest {
    return {
      url: this.getEndpoint(req.model),
      headers: this.getHeaders(req),
      body: req,
    };
  }

  transformResponse(res: ProviderResponse): OpenAIResponse {
    return res.data as OpenAIResponse;
  }

  supportsStreaming(): boolean {
    return true;
  }

  transformStreamChunk(chunk: string): string | null {
    // Return SSE chunk as-is for OpenAI-compatible providers
    return chunk;
  }

  extractTokenUsage(res: ProviderResponse): { prompt: number; completion: number } {
    const data = res.data as OpenAIResponse;
    return {
      prompt: data.usage?.prompt_tokens || 0,
      completion: data.usage?.completion_tokens || 0,
    };
  }

  protected abstract getEndpoint(model: string): string;
  protected abstract getHeaders(req: OpenAIRequest): Record<string, string>;
  protected abstract getApiKey(): string;
  protected abstract getBaseUrl(): string;

  getModelName(originalModel: string): string {
    return originalModel;
  }
}

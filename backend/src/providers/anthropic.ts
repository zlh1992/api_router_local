import { BaseProviderAdapter } from './base';
import { OpenAIRequest, AnthropicRequest, ProviderRequest, ProviderResponse, OpenAIResponse, AnthropicResponse } from '../types';
import { ANTHROPIC_VERSION } from '../config/constants';

export class AnthropicAdapter extends BaseProviderAdapter {
  constructor(private apiKey: string, private baseUrl: string = 'https://api.anthropic.com/v1') {
    super();
  }

  transformRequest(req: OpenAIRequest | AnthropicRequest): ProviderRequest {
    let body: any;
    let endpoint: string;

    if (this.isAnthropicRequest(req)) {
      // Pass through Anthropic format
      body = req;
      endpoint = `${this.baseUrl}/messages`;
    } else {
      // Convert OpenAI format to Anthropic format
      body = this.convertOpenAIRequest(req as OpenAIRequest);
      endpoint = `${this.baseUrl}/messages`;
    }

    return {
      url: endpoint,
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': ANTHROPIC_VERSION,
        'Content-Type': 'application/json',
        'content-type': 'application/json',
      },
      body,
    };
  }

  transformResponse(res: ProviderResponse): OpenAIResponse | AnthropicResponse {
    const data = res.data as AnthropicResponse;

    // If it's an Anthropic format response, return as-is
    if (data.type === 'message') {
      return data;
    }

    // Convert to OpenAI format if needed
    return this.convertToOpenAIFormat(data);
  }

  supportsStreaming(): boolean {
    return true;
  }

  transformStreamChunk(chunk: string): string | null {
    // Anthropic SSE format
    const eventStart = chunk.indexOf('event: ');
    const dataStart = chunk.indexOf('data: ');

    if (eventStart !== -1 && dataStart !== -1) {
      try {
        const event = chunk.slice(eventStart + 7, dataStart).trim();
        const jsonData = chunk.slice(dataStart + 6).trim();

        if (event === 'message_start' || event === 'message_delta') {
          // Convert to OpenAI format
          const parsed = JSON.parse(jsonData);
          if (event === 'message_start') {
            return JSON.stringify({
              id: parsed.message?.id || `chatcmpl-${Date.now()}`,
              object: 'chat.completion.chunk',
              created: Math.floor(Date.now() / 1000),
              model: parsed.message?.model || 'claude-3-sonnet-20240229',
              choices: [{ index: 0, delta: {}, finish_reason: null }],
            });
          }
        } else if (event === 'content_block_delta') {
          const parsed = JSON.parse(jsonData);
          const content = parsed.delta?.text;
          if (content) {
            return JSON.stringify({
              id: `chatcmpl-${Date.now()}`,
              object: 'chat.completion.chunk',
              created: Math.floor(Date.now() / 1000),
              model: 'claude-3-sonnet-20240229',
              choices: [{ index: 0, delta: { content }, finish_reason: null }],
            });
          }
        } else if (event === 'message_stop') {
          return JSON.stringify({
            id: `chatcmpl-${Date.now()}`,
            object: 'chat.completion.chunk',
            created: Math.floor(Date.now() / 1000),
            model: 'claude-3-sonnet-20240229',
            choices: [{ index: 0, delta: {}, finish_reason: 'stop' }],
          });
        }
      } catch (e) {
        // Return chunk as-is if parsing fails
        return chunk;
      }
    }
    return null;
  }

  extractTokenUsage(res: ProviderResponse): { prompt: number; completion: number } {
    const data = res.data as AnthropicResponse;
    return {
      prompt: data.usage?.input_tokens || 0,
      completion: data.usage?.output_tokens || 0,
    };
  }

  getModelName(originalModel: string): string {
    const modelMap: Record<string, string> = {
      'gpt-3.5-turbo': 'claude-3-haiku-20240307',
      'gpt-4': 'claude-3-sonnet-20240229',
      'claude-3-opus': 'claude-3-opus-20240229',
      'claude-3-sonnet': 'claude-3-sonnet-20240229',
      'claude-3-haiku': 'claude-3-haiku-20240307',
    };
    return modelMap[originalModel] || originalModel;
  }

  private isAnthropicRequest(req: any): req is AnthropicRequest {
    return req.max_tokens !== undefined && !req.temperature && !req.messages?.some((m: any) => m.role === 'system');
  }

  private convertOpenAIRequest(req: OpenAIRequest): AnthropicRequest {
    const anthropicMessages: any[] = [];
    let systemMessage: string | undefined;

    for (const msg of req.messages) {
      if (msg.role === 'system') {
        systemMessage = msg.content;
      } else if (msg.role === 'user' || msg.role === 'assistant') {
        anthropicMessages.push({
          role: msg.role,
          content: msg.content,
        });
      }
    }

    return {
      model: this.getModelName(req.model),
      messages: anthropicMessages,
      max_tokens: req.max_tokens || 4096,
      system: systemMessage,
      temperature: req.temperature,
      top_p: req.top_p,
      stream: req.stream,
      stop_sequences: req.stop ? (Array.isArray(req.stop) ? req.stop : [req.stop]) : undefined,
    };
  }

  private convertToOpenAIFormat(res: AnthropicResponse): OpenAIResponse {
    const content = res.content?.[0]?.text || '';
    return {
      id: res.id,
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: res.model,
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content,
          },
          finish_reason: res.stop_reason || 'stop',
        },
      ],
      usage: {
        prompt_tokens: res.usage?.input_tokens || 0,
        completion_tokens: res.usage?.output_tokens || 0,
        total_tokens: (res.usage?.input_tokens || 0) + (res.usage?.output_tokens || 0),
      },
    };
  }
}

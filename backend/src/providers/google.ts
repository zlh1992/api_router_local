import { BaseProviderAdapter, BaseOpenAICompatibleAdapter } from './base';
import { OpenAIRequest, ProviderRequest, ProviderResponse, OpenAIResponse } from '../types';

export class GoogleGeminiAdapter extends BaseProviderAdapter {
  constructor(private apiKey: string, private baseUrl: string = 'https://generativelanguage.googleapis.com/v1beta') {
    super();
  }

  transformRequest(req: OpenAIRequest): ProviderRequest {
    // Transform OpenAI format to Gemini format
    const geminiMessages = req.messages.map(msg => {
      if (msg.role === 'system') {
        return { role: 'user', parts: [{ text: `System: ${msg.content}` }] };
      }
      return {
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      };
    });

    const endpoint = `${this.baseUrl}/models/${this.getModelName(req.model)}:generateContent?key=${this.apiKey}`;

    return {
      url: endpoint,
      headers: {
        'Content-Type': 'application/json',
      },
      body: {
        contents: geminiMessages,
        generationConfig: {
          temperature: req.temperature,
          maxOutputTokens: req.max_tokens,
          topP: req.top_p,
          stopSequences: req.stop ? (Array.isArray(req.stop) ? req.stop : [req.stop]) : undefined,
        },
      },
    };
  }

  transformResponse(res: ProviderResponse): OpenAIResponse {
    const geminiResponse = res.data as any;
    const content = geminiResponse.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const usage = geminiResponse.usageMetadata || {};

    return {
      id: `gemini-${Date.now()}`,
      object: 'chat.completion',
      created: Math.floor(Date.now() / 1000),
      model: geminiResponse.model || 'gemini-pro',
      choices: [
        {
          index: 0,
          message: {
            role: 'assistant',
            content,
          },
          finish_reason: geminiResponse.candidates?.[0]?.finishReason || 'stop',
        },
      ],
      usage: {
        prompt_tokens: usage.promptTokenCount || 0,
        completion_tokens: usage.candidatesTokenCount || 0,
        total_tokens: usage.totalTokenCount || 0,
      },
    };
  }

  supportsStreaming(): boolean {
    return true;
  }

  transformStreamChunk(chunk: string): string | null {
    // Gemini streaming format handling
    try {
      const data = JSON.parse(chunk);
      const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (content) {
        return JSON.stringify({
          id: `gemini-${Date.now()}`,
          object: 'chat.completion.chunk',
          created: Math.floor(Date.now() / 1000),
          model: data.model || 'gemini-pro',
          choices: [
            {
              index: 0,
              delta: { content },
              finish_reason: data.candidates?.[0]?.finishReason || null,
            },
          ],
        });
      }
    } catch (e) {
      // Return chunk as-is if JSON parsing fails
      return chunk;
    }
    return null;
  }

  extractTokenUsage(res: ProviderResponse): { prompt: number; completion: number } {
    const data = res.data as any;
    const usage = data.usageMetadata || {};
    return {
      prompt: usage.promptTokenCount || 0,
      completion: usage.candidatesTokenCount || 0,
    };
  }

  getModelName(originalModel: string): string {
    // Map common OpenAI model names to Gemini
    const modelMap: Record<string, string> = {
      'gpt-3.5-turbo': 'gemini-pro',
      'gpt-4': 'gemini-pro',
      'gemini-pro': 'gemini-pro',
      'gemini-1.5-pro': 'gemini-1.5-pro',
    };
    return modelMap[originalModel] || originalModel;
  }
}

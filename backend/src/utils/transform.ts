import { OpenAIRequest, AnthropicRequest, OpenAIMessage, AnthropicMessage } from '../types';

export function openaiToAnthropic(req: OpenAIRequest): AnthropicRequest {
  const anthropicMessages: AnthropicMessage[] = [];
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
    model: req.model,
    messages: anthropicMessages,
    max_tokens: req.max_tokens || 4096,
    system: systemMessage,
    temperature: req.temperature,
    top_p: req.top_p,
    stream: req.stream,
    stop_sequences: req.stop ? (Array.isArray(req.stop) ? req.stop : [req.stop]) : undefined,
  };
}

export function anthropicToOpenaiMessage(role: string, content: string): OpenAIMessage {
  return {
    role: role === 'assistant' ? 'assistant' : 'user',
    content,
  };
}

export function anthropicUsageToOpenai(inputTokens: number, outputTokens: number) {
  return {
    prompt_tokens: inputTokens,
    completion_tokens: outputTokens,
    total_tokens: inputTokens + outputTokens,
  };
}

export function escapeMarkdown(text: string): string {
  return text.replace(/([\\`*_{}[\]()#+\-.!])/g, '\\$1');
}

export function sanitizeResponseSummary(summary: string, maxLength: number = 200): string {
  if (summary.length <= maxLength) return summary;
  return summary.substring(0, maxLength) + '...';
}

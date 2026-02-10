export function* parseSSE(chunks: Iterable<string>) {
  let buffer = '';

  for (const chunk of chunks) {
    buffer += chunk;

    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.startsWith('data: ')) {
        const data = trimmed.slice(6);
        if (data === '[DONE]') {
          yield { done: true };
          return;
        }
        try {
          yield JSON.parse(data);
        } catch (e) {
          // Skip invalid JSON
        }
      }
    }
  }

  if (buffer.trim()) {
    const trimmed = buffer.trim();
    if (trimmed.startsWith('data: ')) {
      const data = trimmed.slice(6);
      if (data !== '[DONE]') {
        try {
          yield JSON.parse(data);
        } catch (e) {
          // Skip invalid JSON
        }
      }
    }
  }
}

export function formatSSE(data: any): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

export function formatSSEDone(): string {
  return 'data: [DONE]\n\n';
}

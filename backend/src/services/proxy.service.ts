import axios from 'axios';
import { BaseProviderAdapter } from '../providers';
import { OpenAIRequest, OpenAIResponse, ProviderResponse, AnthropicResponse } from '../types';
import { REQUEST_TIMEOUT, STREAM_TIMEOUT, MAX_RETRIES, RETRY_DELAY } from '../config/constants';
import { logger } from '../utils/logger';

export class ProxyService {
  async forwardRequest(
    adapter: BaseProviderAdapter,
    request: OpenAIRequest | any,
    stream: boolean = false
  ): Promise<OpenAIResponse | AnthropicResponse> {
    const startTime = Date.now();
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const providerReq = adapter.transformRequest(request);

        if (stream && adapter.supportsStreaming()) {
          return await this.streamRequest(providerReq, adapter);
        }

        const response = await axios({
          method: 'POST',
          url: providerReq.url,
          headers: providerReq.headers,
          data: providerReq.body,
          timeout: REQUEST_TIMEOUT,
          validateStatus: () => true, // Don't throw on any status
        });

        const providerRes: ProviderResponse = {
          data: response.data,
          status: response.status,
          headers: response.headers as any,
        };

        const transformed = adapter.transformResponse(providerRes);
        const latency = Date.now() - startTime;

        logger.info(`Request completed successfully in ${latency}ms`);
        return transformed;

      } catch (error: any) {
        lastError = error;
        logger.warn(`Attempt ${attempt}/${MAX_RETRIES} failed: ${error.message}`);

        if (attempt < MAX_RETRIES) {
          await this.delay(RETRY_DELAY * attempt);
        }
      }
    }

    throw lastError || new Error('Request failed after retries');
  }

  async streamRequest(
    providerReq: any,
    adapter: BaseProviderAdapter
  ): Promise<AsyncIterable<Buffer>> {
    const response = await axios({
      method: 'POST',
      url: providerReq.url,
      headers: {
        ...providerReq.headers,
        'Accept': 'text/event-stream',
      },
      data: providerReq.body,
      timeout: STREAM_TIMEOUT,
      responseType: 'stream',
    });

    return response.data;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

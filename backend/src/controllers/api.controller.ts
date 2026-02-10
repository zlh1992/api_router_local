import { FastifyRequest, FastifyReply } from 'fastify';
import { RouterService, ProxyService, UsageService } from '../services';
import { createProviderAdapter } from '../providers';
import { OpenAIRequest, AnthropicRequest } from '../types';
import { logger } from '../utils/logger';
import { openAIRequestSchema, anthropicRequestSchema } from '../validators';

export class ApiController {
  constructor(
    private routerService: RouterService,
    private proxyService: ProxyService,
    private usageService: UsageService
  ) {}

  async chatCompletions(request: FastifyRequest, reply: FastifyReply) {
    const startTime = Date.now();
    const apiKey = (request as any).apiKey;

    try {
      // Validate request
      const validated = openAIRequestSchema.parse(request.body);
      const reqBody = validated as OpenAIRequest;

      // Select provider
      const provider = this.routerService.selectProvider(reqBody.model);
      if (!provider) {
        return reply.status(503).send({
          error: 'Service Unavailable',
          message: 'No available providers',
        });
      }

      // Create adapter and forward request
      const adapter = createProviderAdapter(provider);

      let result: any;
      if (reqBody.stream) {
        // Handle streaming response
        reply.raw.setHeader('Content-Type', 'text/event-stream');
        reply.raw.setHeader('Cache-Control', 'no-cache');
        reply.raw.setHeader('Connection', 'keep-alive');

        const providerReq = adapter.transformRequest(reqBody);
        const stream = await this.proxyService.forwardRequest(adapter, reqBody, true);

        for await (const chunk of stream) {
          const chunkStr = chunk.toString();
          const transformed = adapter.transformStreamChunk(chunkStr);
          if (transformed) {
            reply.raw.write(`data: ${transformed}\n\n`);
          }
        }
        reply.raw.write('data: [DONE]\n\n');
        reply.raw.end();

        // Record usage after stream ends
        const latency = Date.now() - startTime;
        this.usageService.recordUsage({
          provider_id: provider.id,
          provider_type: provider.type,
          model: reqBody.model,
          prompt_tokens: 0, // Would need to parse stream for accurate counts
          completion_tokens: 0,
          total_tokens: 0,
          success: true,
          latency_ms: latency,
          api_key_id: apiKey.id,
        });

        return;
      } else {
        // Non-streaming request
        result = await this.proxyService.forwardRequest(adapter, reqBody, false);

        // Extract token usage
        const providerReq = adapter.transformRequest(reqBody);
        const latency = Date.now() - startTime;

        // Record usage
        this.usageService.recordUsage({
          provider_id: provider.id,
          provider_type: provider.type,
          model: reqBody.model,
          prompt_tokens: (result as any).usage?.prompt_tokens || 0,
          completion_tokens: (result as any).usage?.completion_tokens || 0,
          total_tokens: (result as any).usage?.total_tokens || 0,
          success: true,
          latency_ms: latency,
          api_key_id: apiKey.id,
        });

        // Record request log
        this.usageService.recordRequestLog({
          provider_id: provider.id,
          request_body: JSON.stringify(reqBody),
          response_summary: JSON.stringify({ model: result.model, finish_reason: result.choices?.[0]?.finish_reason }),
          status_code: 200,
          latency_ms: latency,
          api_key_id: apiKey.id,
        });

        return result;
      }

    } catch (error: any) {
      const latency = Date.now() - startTime;
      logger.error(`API request failed: ${error.message}`, { error });

      // Record failed usage
      const provider = this.routerService.selectProvider();
      if (provider) {
        this.usageService.recordUsage({
          provider_id: provider.id,
          provider_type: provider.type,
          model: (request.body as any).model || 'unknown',
          prompt_tokens: 0,
          completion_tokens: 0,
          total_tokens: 0,
          success: false,
          error_message: error.message,
          latency_ms: latency,
          api_key_id: apiKey.id,
        });

        this.usageService.recordRequestLog({
          provider_id: provider.id,
          error_message: error.message,
          latency_ms: latency,
          api_key_id: apiKey.id,
        });
      }

      return reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message || 'Request failed',
      });
    }
  }

  async anthropicMessages(request: FastifyRequest, reply: FastifyReply) {
    const startTime = Date.now();
    const apiKey = (request as any).apiKey;

    try {
      // Validate request
      const validated = anthropicRequestSchema.parse(request.body);
      const reqBody = validated as AnthropicRequest;

      // Select provider (prefer Anthropic-compatible)
      const provider = this.routerService.selectProvider(reqBody.model);
      if (!provider) {
        return reply.status(503).send({
          error: 'Service Unavailable',
          message: 'No available providers',
        });
      }

      // Create adapter and forward request
      const adapter = createProviderAdapter(provider);

      const result = await this.proxyService.forwardRequest(adapter, reqBody, false);
      const latency = Date.now() - startTime;

      // Record usage
      this.usageService.recordUsage({
        provider_id: provider.id,
        provider_type: provider.type,
        model: reqBody.model,
        prompt_tokens: (result as any).usage?.input_tokens || 0,
        completion_tokens: (result as any).usage?.output_tokens || 0,
        total_tokens: ((result as any).usage?.input_tokens || 0) + ((result as any).usage?.output_tokens || 0),
        success: true,
        latency_ms: latency,
        api_key_id: apiKey.id,
      });

      // Record request log
      this.usageService.recordRequestLog({
        provider_id: provider.id,
        request_body: JSON.stringify(reqBody),
        response_summary: JSON.stringify({ model: result.model, stop_reason: result.stop_reason }),
        status_code: 200,
        latency_ms: latency,
        api_key_id: apiKey.id,
      });

      return result;

    } catch (error: any) {
      const latency = Date.now() - startTime;
      logger.error(`Anthropic API request failed: ${error.message}`, { error });

      const provider = this.routerService.selectProvider();
      if (provider) {
        this.usageService.recordUsage({
          provider_id: provider.id,
          provider_type: provider.type,
          model: (request.body as any).model || 'unknown',
          prompt_tokens: 0,
          completion_tokens: 0,
          total_tokens: 0,
          success: false,
          error_message: error.message,
          latency_ms: latency,
          api_key_id: apiKey.id,
        });
      }

      return reply.status(500).send({
        error: 'Internal Server Error',
        message: error.message || 'Request failed',
      });
    }
  }
}

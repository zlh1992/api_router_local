import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { ApiController } from '../controllers';

export async function apiRoutes(
  app: FastifyInstance,
  options: FastifyPluginOptions,
  done: () => void
) {
  const controller = options.controller as ApiController;

  // OpenAI compatible endpoints
  app.post('/v1/chat/completions', {
    handler: (request, reply) => controller.chatCompletions(request, reply),
  });

  // Anthropic compatible endpoints
  app.post('/v1/messages', {
    handler: (request, reply) => controller.anthropicMessages(request, reply),
  });

  done();
}

import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { StatsController } from '../controllers';

export async function statsRoutes(
  app: FastifyInstance,
  options: FastifyPluginOptions,
  done: () => void
) {
  const controller = options.controller as StatsController;

  app.get('/stats/overview', {
    handler: (request, reply) => controller.getOverview(request, reply),
  });

  app.get('/stats/usage', {
    handler: (request, reply) => controller.getUsage(request, reply),
  });

  app.get('/stats/by-provider', {
    handler: (request, reply) => controller.getByProvider(request, reply),
  });

  app.get('/stats/requests', {
    handler: (request, reply) => controller.getRequestLogs(request, reply),
  });

  done();
}

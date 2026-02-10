import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { AdminController } from '../controllers';
import { providerCreateSchema, providerUpdateSchema, apiKeyCreateSchema } from '../validators';

export async function adminRoutes(
  app: FastifyInstance,
  options: FastifyPluginOptions,
  done: () => void
) {
  const controller = options.controller as AdminController;

  // Provider endpoints
  app.get('/providers', {
    handler: (request, reply) => controller.getProviders(request, reply),
  });

  app.get('/providers/:id', {
    handler: (request, reply) => controller.getProvider(request, reply),
  });

  app.post('/providers', {
    schema: { body: providerCreateSchema },
    handler: (request, reply) => controller.createProvider(request, reply),
  });

  app.put('/providers/:id', {
    schema: { body: providerUpdateSchema },
    handler: (request, reply) => controller.updateProvider(request, reply),
  });

  app.delete('/providers/:id', {
    handler: (request, reply) => controller.deleteProvider(request, reply),
  });

  app.patch('/providers/:id/toggle', {
    handler: (request, reply) => controller.toggleProvider(request, reply),
  });

  app.post('/providers/:id/test', {
    handler: (request, reply) => controller.testProvider(request, reply),
  });

  // API Key endpoints
  app.get('/keys', {
    handler: (request, reply) => controller.getApiKeys(request, reply),
  });

  app.post('/keys', {
    schema: { body: apiKeyCreateSchema },
    handler: (request, reply) => controller.createApiKey(request, reply),
  });

  app.delete('/keys/:id', {
    handler: (request, reply) => controller.deleteApiKey(request, reply),
  });

  app.patch('/keys/:id/revoke', {
    handler: (request, reply) => controller.revokeApiKey(request, reply),
  });

  done();
}

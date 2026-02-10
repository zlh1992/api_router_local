import fastify, { FastifyInstance, FastifyError } from 'fastify';
import { join } from 'path';
import { config } from './config';
import { initDatabase } from './config/database';
import { ProviderModel, ApiKeyModel, UsageModel, RequestLogModel } from './models';
import { RouterService, ProviderService, UsageService, ProxyService } from './services';
import { ApiController, AdminController, StatsController } from './controllers';
import { apiRoutes, adminRoutes, statsRoutes } from './routes';
import { createAuthMiddleware, createLoggingMiddleware, skipAuth, setupCors } from './middleware';
import { logger } from './utils';

export async function createApp(): Promise<FastifyInstance> {
  // Initialize Fastify
  const app = fastify({
    logger: false, // We use custom logger
    ignoreTrailingSlash: true,
  });

  // Setup CORS
  setupCors(app);

  // Initialize database
  const db = initDatabase(config.databasePath);

  // Initialize models
  const providerModel = new ProviderModel(db);
  const apiKeyModel = new ApiKeyModel(db, config.apiKeySalt);
  const usageModel = new UsageModel(db);
  const requestLogModel = new RequestLogModel(db);

  // Initialize services
  const routerService = new RouterService(providerModel);
  const providerService = new ProviderService(providerModel);
  const usageService = new UsageService(usageModel, requestLogModel);
  const proxyService = new ProxyService();

  // Initialize controllers
  const apiController = new ApiController(routerService, proxyService, usageService);
  const adminController = new AdminController(providerService, apiKeyModel, usageService);
  const statsController = new StatsController(usageService);

  // Global middleware
  app.addHook('onRequest', createLoggingMiddleware());

  // Auth middleware (skip for certain paths)
  const auth = createAuthMiddleware(apiKeyModel);
  app.addHook('onRequest', async (request, reply) => {
    if (!skipAuth(request)) {
      return auth(request, reply);
    }
  });

  // Register routes
  app.register(apiRoutes, { prefix: '/', controller: apiController });
  app.register(adminRoutes, { prefix: '/api', controller: adminController });
  app.register(statsRoutes, { prefix: '/api', controller: statsController });

  // Serve static files for frontend
  app.register(require('@fastify/static'), {
    root: join(__dirname, '../../frontend/dist'),
    prefix: '/',
  });

  // SPA fallback
  app.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith('/api') || request.url.startsWith('/v1')) {
      reply.code(404).send({ error: 'Not Found' });
    } else {
      reply.sendFile('index.html');
    }
  });

  // Health check
  app.get('/health', async (request, reply) => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // Global error handler
  app.setErrorHandler((error: FastifyError, request, reply) => {
    logger.error('Global error handler:', { error: error.message, stack: error.stack });

    reply.status(error.statusCode || 500).send({
      error: {
        message: error.message || 'Internal Server Error',
        code: error.code || 'INTERNAL_ERROR',
      },
    });
  });

  // Graceful shutdown
  const gracefulShutdown = async (signal: string) => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    await app.close();
    db.close();
    logger.info('Server closed');
    process.exit(0);
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  return app;
}

import { FastifyInstance } from 'fastify';

export function setupCors(app: FastifyInstance) {
  app.register(require('@fastify/cors'), {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'anthropic-version'],
  });
}

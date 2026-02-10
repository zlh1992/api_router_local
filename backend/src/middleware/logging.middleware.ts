import { FastifyRequest, FastifyReply } from 'fastify';
import { logger } from '../utils/logger';

export async function loggingMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const startTime = Date.now();

  // Log request
  logger.info({
    method: request.method,
    url: request.url,
    userAgent: request.headers['user-agent'],
    ip: request.ip,
  });

  // Log response when done
  reply.addHook('onSend', async () => {
    const duration = Date.now() - startTime;
    logger.info({
      method: request.method,
      url: request.url,
      statusCode: reply.statusCode,
      duration: `${duration}ms`,
    });
  });
}

export function createLoggingMiddleware() {
  return loggingMiddleware;
}

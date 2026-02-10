import { FastifyRequest, FastifyReply } from 'fastify';
import { ApiKeyModel } from '../models';
import { ApiKey } from '../types';
import { logger } from '../utils/logger';

export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply,
  apiKeyModel: ApiKeyModel
) {
  let apiKey: string | undefined;

  // Try to get API key from Authorization header (Bearer token)
  const authHeader = request.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    apiKey = authHeader.substring(7);
  }

  // Try to get API key from x-api-key header (Anthropic style)
  if (!apiKey && request.headers['x-api-key']) {
    apiKey = request.headers['x-api-key'] as string;
  }

  // Try to get API key from query parameter
  if (!apiKey && request.query && typeof request.query === 'object' && 'api_key' in request.query) {
    apiKey = (request.query as any).api_key;
  }

  if (!apiKey) {
    logger.warn('Request missing API key');
    return reply.status(401).send({
      error: 'Unauthorized',
      message: 'API key is required',
    });
  }

  const keyData = apiKeyModel.validate(apiKey);

  if (!keyData) {
    logger.warn(`Invalid API key attempted: ${apiKey.substring(0, 8)}...`);
    return reply.status(401).send({
      error: 'Unauthorized',
      message: 'Invalid API key',
    });
  }

  if (!keyData.enabled) {
    logger.warn(`Revoked API key attempted: ${apiKey.substring(0, 8)}...`);
    return reply.status(401).send({
      error: 'Unauthorized',
      message: 'API key has been revoked',
    });
  }

  // Attach API key data to request for later use
  (request as any).apiKey = keyData;

  logger.info(`API key validated: ${keyData.name}`);
}

export function createAuthMiddleware(apiKeyModel: ApiKeyModel) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    return authMiddleware(request, reply, apiKeyModel);
  };
}

export function skipAuth(request: FastifyRequest): boolean {
  // Skip auth for health check and public endpoints
  const path = request.url;
  return (
    path === '/health' ||
    path === '/' ||
    path.startsWith('/api/docs') ||
    path.startsWith('/static')
  );
}

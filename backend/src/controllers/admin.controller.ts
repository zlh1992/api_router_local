import { FastifyRequest, FastifyReply } from 'fastify';
import { ProviderService, UsageService } from '../services';
import { ProviderModel, ApiKeyModel } from '../models';
import { ProviderType } from '../types';
import { logger } from '../utils/logger';

export class AdminController {
  constructor(
    private providerService: ProviderService,
    private apiKeyModel: ApiKeyModel,
    private usageService: UsageService
  ) {}

  // Provider endpoints
  async getProviders(request: FastifyRequest, reply: FastifyReply) {
    try {
      const providers = this.providerService.getAllProviders();
      // Return without API keys for security
      const safeProviders = providers.map(p => ({
        ...p,
        api_key: p.api_key.substring(0, 8) + '...',
      }));
      return reply.send({ data: safeProviders });
    } catch (error: any) {
      logger.error('Failed to get providers', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async getProvider(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const provider = this.providerService.getProvider(id);

      if (!provider) {
        return reply.status(404).send({ error: 'Provider not found' });
      }

      return reply.send({
        data: {
          ...provider,
          api_key: provider.api_key.substring(0, 8) + '...',
        },
      });
    } catch (error: any) {
      logger.error('Failed to get provider', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async createProvider(request: FastifyRequest, reply: FastifyReply) {
    try {
      const data = request.body as any;
      const provider = this.providerService.createProvider(data);
      return reply.status(201).send({ data: provider });
    } catch (error: any) {
      logger.error('Failed to create provider', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async updateProvider(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const data = request.body as any;
      const provider = this.providerService.updateProvider(id, data);

      if (!provider) {
        return reply.status(404).send({ error: 'Provider not found' });
      }

      return reply.send({ data: provider });
    } catch (error: any) {
      logger.error('Failed to update provider', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async deleteProvider(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const success = this.providerService.deleteProvider(id);

      if (!success) {
        return reply.status(404).send({ error: 'Provider not found' });
      }

      return reply.status(204).send();
    } catch (error: any) {
      logger.error('Failed to delete provider', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async toggleProvider(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const { enabled } = request.body as { enabled: boolean };

      const provider = enabled
        ? this.providerService.enableProvider(id)
        : this.providerService.disableProvider(id);

      if (!provider) {
        return reply.status(404).send({ error: 'Provider not found' });
      }

      return reply.send({ data: provider });
    } catch (error: any) {
      logger.error('Failed to toggle provider', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  // API Key endpoints
  async getApiKeys(request: FastifyRequest, reply: FastifyReply) {
    try {
      const keys = this.apiKeyModel.findAll();
      return reply.send({ data: keys });
    } catch (error: any) {
      logger.error('Failed to get API keys', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async createApiKey(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { name } = request.body as { name: string };
      const key = this.apiKeyModel.create(name);
      return reply.status(201).send({ data: key });
    } catch (error: any) {
      logger.error('Failed to create API key', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async deleteApiKey(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const success = this.apiKeyModel.delete(id);

      if (!success) {
        return reply.status(404).send({ error: 'API Key not found' });
      }

      return reply.status(204).send();
    } catch (error: any) {
      logger.error('Failed to delete API key', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async revokeApiKey(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const key = this.apiKeyModel.revoke(id);

      if (!key) {
        return reply.status(404).send({ error: 'API Key not found' });
      }

      return reply.send({ data: key });
    } catch (error: any) {
      logger.error('Failed to revoke API key', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async testProvider(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as { id: string };
      const result = await this.providerService.testProvider(id);
      return reply.send({ data: result });
    } catch (error: any) {
      logger.error('Failed to test provider', { error });
      return reply.status(500).send({ error: error.message });
    }
  }
}

import { FastifyRequest, FastifyReply } from 'fastify';
import { UsageService } from '../services';
import { logger } from '../utils/logger';

export class StatsController {
  constructor(private usageService: UsageService) {}

  async getOverview(request: FastifyRequest, reply: FastifyReply) {
    try {
      const overview = this.usageService.getOverview();
      return reply.send({ data: overview });
    } catch (error: any) {
      logger.error('Failed to get overview stats', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async getUsage(request: FastifyRequest, reply: FastifyReply) {
    try {
      const query = request.query as any;
      const startDate = query.start_date ? new Date(query.start_date) : new Date(Date.now() - 24 * 60 * 60 * 1000);
      const endDate = query.end_date ? new Date(query.end_date) : new Date();
      const limit = parseInt(query.limit) || 100;
      const offset = parseInt(query.offset) || 0;

      let usage: any;
      if (query.provider_id) {
        usage = this.usageService.getUsageByProvider(query.provider_id, limit);
      } else if (query.api_key_id) {
        usage = this.usageService.getUsageByApiKey(query.api_key_id, limit);
      } else {
        usage = this.usageService.getUsageByDateRange(startDate, endDate).slice(offset, offset + limit);
      }

      return reply.send({ data: usage, total: usage.length });
    } catch (error: any) {
      logger.error('Failed to get usage stats', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async getByProvider(request: FastifyRequest, reply: FastifyReply) {
    try {
      const query = request.query as any;
      const startDate = query.start_date ? new Date(query.start_date) : new Date(Date.now() - 24 * 60 * 60 * 1000);
      const endDate = query.end_date ? new Date(query.end_date) : new Date();

      const stats = this.usageService.getProviderStats(startDate, endDate);
      return reply.send({ data: stats });
    } catch (error: any) {
      logger.error('Failed to get provider stats', { error });
      return reply.status(500).send({ error: error.message });
    }
  }

  async getRequestLogs(request: FastifyRequest, reply: FastifyReply) {
    try {
      const query = request.query as any;
      const limit = parseInt(query.limit) || 100;
      const offset = parseInt(query.offset) || 0;

      let logs: any;
      if (query.provider_id) {
        logs = this.usageService.getRequestLogsByProvider(query.provider_id, limit, offset);
      } else if (query.api_key_id) {
        logs = this.usageService.getRequestLogsByApiKey(query.api_key_id, limit, offset);
      } else {
        logs = this.usageService.getRequestLogs(limit, offset);
      }

      return reply.send({ data: logs, total: logs.length });
    } catch (error: any) {
      logger.error('Failed to get request logs', { error });
      return reply.status(500).send({ error: error.message });
    }
  }
}

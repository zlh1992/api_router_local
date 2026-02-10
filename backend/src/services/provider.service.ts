import { ProviderModel } from '../models';
import { ProviderConfig, ProviderType } from '../types';
import { logger } from '../utils/logger';

export class ProviderService {
  constructor(private providerModel: ProviderModel) {}

  createProvider(data: {
    name: string;
    type: ProviderType;
    api_key: string;
    api_url: string;
    weight?: number;
    models?: string[];
    rate_limit?: number;
  }): ProviderConfig {
    const provider = this.providerModel.create({
      name: data.name,
      type: data.type,
      api_key: data.api_key,
      api_url: data.api_url,
      weight: data.weight || 10,
      enabled: true,
      models: data.models || [],
      rate_limit: data.rate_limit,
    });

    logger.info(`Created provider: ${provider.name} (${provider.type})`);
    return provider;
  }

  getProvider(id: string): ProviderConfig | undefined {
    return this.providerModel.findById(id);
  }

  getAllProviders(): ProviderConfig[] {
    return this.providerModel.findAll();
  }

  getEnabledProviders(): ProviderConfig[] {
    return this.providerModel.findEnabled();
  }

  updateProvider(
    id: string,
    data: Partial<{
      name: string;
      api_key: string;
      api_url: string;
      weight: number;
      enabled: boolean;
      models: string[];
      rate_limit: number;
    }>
  ): ProviderConfig | undefined {
    const provider = this.providerModel.update(id, data);
    if (provider) {
      logger.info(`Updated provider: ${provider.name} (${provider.type})`);
    }
    return provider;
  }

  deleteProvider(id: string): boolean {
    const provider = this.providerModel.findById(id);
    if (provider) {
      const deleted = this.providerModel.delete(id);
      if (deleted) {
        logger.info(`Deleted provider: ${provider.name} (${provider.type})`);
      }
      return deleted;
    }
    return false;
  }

  enableProvider(id: string): ProviderConfig | undefined {
    return this.providerModel.setEnabled(id, true);
  }

  disableProvider(id: string): ProviderConfig | undefined {
    return this.providerModel.setEnabled(id, false);
  }

  testProvider(id: string): Promise<{ success: boolean; latency: number; error?: string }> {
    const provider = this.providerModel.findById(id);
    if (!provider) {
      return Promise.resolve({ success: false, latency: 0, error: 'Provider not found' });
    }

    return new Promise((resolve) => {
      const startTime = Date.now();
      // Simulate a simple health check
      setTimeout(() => {
        const latency = Date.now() - startTime;
        resolve({ success: true, latency });
      }, 100);
    });
  }
}

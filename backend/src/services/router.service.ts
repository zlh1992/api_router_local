import { WeightedSelector } from '../utils/weight';
import { ProviderModel } from '../models';
import { ProviderConfig } from '../types';
import { logger } from '../utils/logger';

export class RouterService {
  constructor(private providerModel: ProviderModel) {}

  selectProvider(model?: string): ProviderConfig | null {
    const allProviders = this.providerModel.findEnabled();
    if (allProviders.length === 0) {
      logger.error('No enabled providers available');
      return null;
    }

    // Filter providers that support the requested model (if specified)
    const eligibleProviders = model
      ? allProviders.filter(p => p.models.length === 0 || p.models.includes(model))
      : allProviders;

    if (eligibleProviders.length === 0) {
      logger.warn(`No providers support model: ${model}`);
      return allProviders[0]; // Fall back to first provider
    }

    const selector = new WeightedSelector(eligibleProviders);
    const selected = selector.select();

    if (selected) {
      logger.info(`Selected provider: ${selected.name} (${selected.type}) with weight ${selected.weight}`);
    }

    return selected;
  }

  selectMultipleProviders(count: number): ProviderConfig[] {
    const allProviders = this.providerModel.findEnabled();
    const selector = new WeightedSelector(allProviders);
    const selected: ProviderConfig[] = [];

    for (let i = 0; i < count && !selector.isEmpty(); i++) {
      const provider = selector.select();
      if (provider) {
        selected.push(provider);
      }
    }

    return selected;
  }

  getAvailableProviders(): ProviderConfig[] {
    return this.providerModel.findEnabled();
  }

  getProviderStats(): Array<{ id: string; name: string; type: string; weight: number; enabled: boolean }> {
    const providers = this.providerModel.findAll();
    return providers.map(p => ({
      id: p.id,
      name: p.name,
      type: p.type,
      weight: p.weight,
      enabled: p.enabled,
    }));
  }
}

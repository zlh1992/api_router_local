import { ProviderConfig } from '../types';

export class WeightedSelector {
  private providers: Array<ProviderConfig & { cumulativeWeight: number }>;
  private totalWeight: number;

  constructor(providers: ProviderConfig[]) {
    this.providers = providers.filter(p => p.enabled).map(p => ({
      ...p,
      cumulativeWeight: 0,
    }));

    this.totalWeight = 0;
    this.providers.forEach(p => {
      this.totalWeight += p.weight;
      p.cumulativeWeight = this.totalWeight;
    });
  }

  select(): ProviderConfig | null {
    if (this.providers.length === 0) return null;
    if (this.providers.length === 1) return this.providers[0];

    const random = Math.random() * this.totalWeight;
    let left = 0;
    let right = this.providers.length - 1;

    while (left < right) {
      const mid = Math.floor((left + right) / 2);
      if (this.providers[mid].cumulativeWeight < random) {
        left = mid + 1;
      } else {
        right = mid;
      }
    }

    return this.providers[left];
  }

  getAll(): ProviderConfig[] {
    return this.providers;
  }

  getTotalWeight(): number {
    return this.totalWeight;
  }

  isEmpty(): boolean {
    return this.providers.length === 0;
  }
}

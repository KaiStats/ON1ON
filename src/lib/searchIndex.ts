import { eventBus, APP_EVENTS } from './eventBus';

interface SearchableItem {
  id: string;
  type: 'report' | 'alert' | 'booking' | 'setting';
  title: string;
  description?: string;
  content: string;
  metadata?: Record<string, any>;
  timestamp: number;
  url: string;
}

class SearchIndex {
  private index: Map<string, SearchableItem> = new Map();
  private storageKey = 'search_index';

  constructor() {
    this.loadIndex();
    this.setupEventListeners();
  }

  private loadIndex(): void {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const data = JSON.parse(stored);
        this.index = new Map(Object.entries(data));
      }
    } catch (error) {
      console.error('Failed to load search index:', error);
      this.index = new Map();
    }
  }

  private saveIndex(): void {
    try {
      const data = Object.fromEntries(this.index);
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save search index:', error);
    }
  }

  private setupEventListeners(): void {
    eventBus.on(APP_EVENTS.SEARCH_INDEX_UPDATE, (data: any) => {
      if (data.action === 'add') {
        this.addToIndex(data.data, data.table);
      } else if (data.action === 'update') {
        this.updateIndex(data.data, data.table);
      } else if (data.action === 'delete') {
        this.removeFromIndex(data.id);
      }
    });
  }

  private addToIndex(data: any, table: string): void {
    const item = this.transformToSearchable(data, table);
    if (item) {
      this.index.set(item.id, item);
      this.saveIndex();
    }
  }

  private updateIndex(data: any, table: string): void {
    this.addToIndex(data, table);
  }

  private removeFromIndex(id: string): void {
    this.index.delete(id);
    this.saveIndex();
  }

  private transformToSearchable(data: any, table: string): SearchableItem | null {
    switch (table) {
      case 'revenue_scans':
        return {
          id: data.id,
          type: 'report',
          title: `Revenue Report - ${data.businessName || 'Unknown'}`,
          description: `Created ${new Date(data.createdAt).toLocaleDateString()}`,
          content: `${data.businessName} revenue analysis report`,
          metadata: { status: data.status },
          timestamp: new Date(data.createdAt).getTime(),
          url: `/my-reports?id=${data.id}`
        };

      case 'ai_revenue_alerts':
        return {
          id: data.id,
          type: 'alert',
          title: data.alertType || 'Revenue Alert',
          description: data.message,
          content: `${data.alertType} ${data.message} priority: ${data.priority}`,
          metadata: { priority: data.priority },
          timestamp: new Date(data.createdAt).getTime(),
          url: `/dashboard?alert=${data.id}`
        };

      case 'demo_bookings':
        return {
          id: data.id,
          type: 'booking',
          title: 'Demo Booking',
          description: `Scheduled for ${new Date(data.scheduledAt).toLocaleDateString()}`,
          content: `Demo booking ${data.status}`,
          metadata: { status: data.status },
          timestamp: new Date(data.scheduledAt).getTime(),
          url: `/booking?id=${data.id}`
        };

      default:
        return null;
    }
  }

  search(query: string, options?: { type?: SearchableItem['type']; limit?: number }): SearchableItem[] {
    const normalizedQuery = query.toLowerCase().trim();

    if (!normalizedQuery) {
      return [];
    }

    const results = Array.from(this.index.values())
      .filter(item => {
        if (options?.type && item.type !== options.type) {
          return false;
        }

        const searchableText = `${item.title} ${item.description} ${item.content}`.toLowerCase();
        return searchableText.includes(normalizedQuery);
      })
      .sort((a, b) => {
        const aScore = this.calculateRelevance(a, normalizedQuery);
        const bScore = this.calculateRelevance(b, normalizedQuery);
        return bScore - aScore;
      });

    return options?.limit ? results.slice(0, options.limit) : results;
  }

  private calculateRelevance(item: SearchableItem, query: string): number {
    let score = 0;

    const titleLower = item.title.toLowerCase();
    const descriptionLower = item.description?.toLowerCase() || '';
    const contentLower = item.content.toLowerCase();

    if (titleLower.includes(query)) score += 10;
    if (titleLower.startsWith(query)) score += 5;
    if (descriptionLower.includes(query)) score += 5;
    if (contentLower.includes(query)) score += 2;

    const recencyBonus = Math.max(0, 1 - (Date.now() - item.timestamp) / (30 * 24 * 60 * 60 * 1000));
    score += recencyBonus;

    return score;
  }

  getRecent(limit: number = 10): SearchableItem[] {
    return Array.from(this.index.values())
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, limit);
  }

  getByType(type: SearchableItem['type']): SearchableItem[] {
    return Array.from(this.index.values()).filter(item => item.type === type);
  }

  clear(): void {
    this.index.clear();
    this.saveIndex();
  }

  getSize(): number {
    return this.index.size;
  }
}

export const searchIndex = new SearchIndex();

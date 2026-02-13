import { supabase } from './supabase';

interface QueryCache {
  data: any;
  timestamp: number;
  ttl: number;
}

class DatabaseOptimizer {
  private cache: Map<string, QueryCache> = new Map();
  private readonly DEFAULT_TTL = 5 * 60 * 1000;
  private readonly MAX_CACHE_SIZE = 100;

  private generateCacheKey(table: string, query: any): string {
    return `${table}:${JSON.stringify(query)}`;
  }

  private isExpired(cached: QueryCache): boolean {
    return Date.now() - cached.timestamp > cached.ttl;
  }

  private evictOldestEntry() {
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
  }

  async cachedQuery<T>(
    table: string,
    queryFn: () => Promise<{ data: T; error: any }>,
    ttl: number = this.DEFAULT_TTL
  ): Promise<{ data: T; error: any }> {
    const cacheKey = this.generateCacheKey(table, queryFn.toString());
    const cached = this.cache.get(cacheKey);

    if (cached && !this.isExpired(cached)) {
      return { data: cached.data, error: null };
    }

    const result = await queryFn();

    if (!result.error && result.data) {
      this.evictOldestEntry();
      this.cache.set(cacheKey, {
        data: result.data,
        timestamp: Date.now(),
        ttl,
      });
    }

    return result;
  }

  invalidateCache(pattern?: string) {
    if (pattern) {
      const keys = Array.from(this.cache.keys());
      keys.forEach((key) => {
        if (key.includes(pattern)) {
          this.cache.delete(key);
        }
      });
    } else {
      this.cache.clear();
    }
  }

  async batchQuery<T>(
    table: string,
    ids: string[],
    column: string = 'id'
  ): Promise<{ data: T[] | null; error: any }> {
    if (ids.length === 0) {
      return { data: [], error: null };
    }

    const BATCH_SIZE = 100;
    const batches: string[][] = [];

    for (let i = 0; i < ids.length; i += BATCH_SIZE) {
      batches.push(ids.slice(i, i + BATCH_SIZE));
    }

    try {
      const results = await Promise.all(
        batches.map((batch) =>
          supabase.from(table).select('*').in(column, batch)
        )
      );

      const data = results.flatMap((r) => r.data || []) as T[];
      const errors = results.filter((r) => r.error);

      if (errors.length > 0) {
        return { data: null, error: errors[0].error };
      }

      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  }

  async optimizedSelect<T>(
    table: string,
    columns: string[],
    filters?: Record<string, any>,
    options?: {
      limit?: number;
      offset?: number;
      orderBy?: { column: string; ascending?: boolean };
      cache?: boolean;
      cacheTTL?: number;
    }
  ): Promise<{ data: T[] | null; error: any }> {
    const queryFn = async () => {
      let query = supabase.from(table).select(columns.join(','));

      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            query = query.in(key, value);
          } else if (value !== null && value !== undefined) {
            query = query.eq(key, value);
          }
        });
      }

      if (options?.orderBy) {
        query = query.order(options.orderBy.column, {
          ascending: options.orderBy.ascending ?? true,
        });
      }

      if (options?.limit) {
        query = query.limit(options.limit);
      }

      if (options?.offset) {
        query = query.range(
          options.offset,
          options.offset + (options.limit || 10) - 1
        );
      }

      return query;
    };

    if (options?.cache) {
      return this.cachedQuery(table, queryFn, options.cacheTTL);
    }

    return queryFn();
  }

  async prefetchRelatedData<T>(
    primaryData: any[],
    relationConfig: {
      table: string;
      foreignKey: string;
      localKey: string;
      columns?: string[];
    }
  ): Promise<Map<string, T[]>> {
    const foreignKeys = primaryData
      .map((item) => item[relationConfig.localKey])
      .filter(Boolean);

    if (foreignKeys.length === 0) {
      return new Map();
    }

    const { data: relatedData } = await this.batchQuery<T>(
      relationConfig.table,
      foreignKeys,
      relationConfig.foreignKey
    );

    const relationMap = new Map<string, T[]>();
    relatedData?.forEach((item: any) => {
      const key = item[relationConfig.foreignKey];
      if (!relationMap.has(key)) {
        relationMap.set(key, []);
      }
      relationMap.get(key)!.push(item);
    });

    return relationMap;
  }

  async paginatedQuery<T>(
    table: string,
    options: {
      columns?: string[];
      filters?: Record<string, any>;
      orderBy?: { column: string; ascending?: boolean };
      pageSize?: number;
      page?: number;
    }
  ): Promise<{
    data: T[] | null;
    error: any;
    pagination: {
      page: number;
      pageSize: number;
      totalPages: number;
      totalCount: number;
    };
  }> {
    const pageSize = options.pageSize || 20;
    const page = options.page || 1;
    const offset = (page - 1) * pageSize;

    const countQuery = supabase
      .from(table)
      .select('*', { count: 'exact', head: true });

    if (options.filters) {
      Object.entries(options.filters).forEach(([key, value]) => {
        countQuery.eq(key, value);
      });
    }

    const { count, error: countError } = await countQuery;

    if (countError) {
      return {
        data: null,
        error: countError,
        pagination: {
          page: 0,
          pageSize: 0,
          totalPages: 0,
          totalCount: 0,
        },
      };
    }

    const { data, error } = await this.optimizedSelect<T>(
      table,
      options.columns || ['*'],
      options.filters,
      {
        limit: pageSize,
        offset,
        orderBy: options.orderBy,
      }
    );

    return {
      data,
      error,
      pagination: {
        page,
        pageSize,
        totalPages: Math.ceil((count || 0) / pageSize),
        totalCount: count || 0,
      },
    };
  }

  getCacheStats() {
    return {
      size: this.cache.size,
      maxSize: this.MAX_CACHE_SIZE,
      entries: Array.from(this.cache.entries()).map(([key, value]) => ({
        key,
        size: JSON.stringify(value.data).length,
        age: Date.now() - value.timestamp,
        ttl: value.ttl,
        expired: this.isExpired(value),
      })),
    };
  }

  clearExpiredEntries() {
    const keys = Array.from(this.cache.keys());
    keys.forEach((key) => {
      const cached = this.cache.get(key);
      if (cached && this.isExpired(cached)) {
        this.cache.delete(key);
      }
    });
  }
}

export const dbOptimizer = new DatabaseOptimizer();

setInterval(() => {
  dbOptimizer.clearExpiredEntries();
}, 60 * 1000);

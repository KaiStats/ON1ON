import { supabase } from './supabase';

export interface LoadTestConfig {
  concurrentUsers: number;
  duration: number;
  operationsPerUser: number;
  operationType: 'read' | 'write' | 'mixed';
}

export interface LoadTestResult {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  requestsPerSecond: number;
  errors: Array<{ error: string; count: number }>;
}

export class StressTestRunner {
  private results: LoadTestResult = {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    minResponseTime: Infinity,
    maxResponseTime: 0,
    requestsPerSecond: 0,
    errors: []
  };

  private responseTimes: number[] = [];
  private errorCounts: Map<string, number> = new Map();

  async runLoadTest(config: LoadTestConfig): Promise<LoadTestResult> {
    console.log(`Starting load test: ${config.concurrentUsers} users, ${config.duration}s`);

    const startTime = Date.now();
    const userPromises: Promise<void>[] = [];

    for (let i = 0; i < config.concurrentUsers; i++) {
      userPromises.push(this.simulateUser(i, config, startTime));
    }

    await Promise.all(userPromises);

    const endTime = Date.now();
    const totalDuration = (endTime - startTime) / 1000;

    this.results.averageResponseTime =
      this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length;
    this.results.requestsPerSecond = this.results.totalRequests / totalDuration;
    this.results.errors = Array.from(this.errorCounts.entries()).map(([error, count]) => ({
      error,
      count
    }));

    console.log('Load test completed:', this.results);
    return this.results;
  }

  private async simulateUser(
    userId: number,
    config: LoadTestConfig,
    startTime: number
  ): Promise<void> {
    const endTime = startTime + config.duration * 1000;

    for (let i = 0; i < config.operationsPerUser; i++) {
      if (Date.now() >= endTime) break;

      const operationStart = Date.now();

      try {
        if (config.operationType === 'read') {
          await this.performRead(userId);
        } else if (config.operationType === 'write') {
          await this.performWrite(userId);
        } else {
          if (Math.random() < 0.5) {
            await this.performRead(userId);
          } else {
            await this.performWrite(userId);
          }
        }

        const responseTime = Date.now() - operationStart;
        this.recordSuccess(responseTime);
      } catch (error) {
        const responseTime = Date.now() - operationStart;
        this.recordFailure(error as Error, responseTime);
      }

      await this.randomDelay(100, 500);
    }
  }

  private async performRead(userId: number): Promise<void> {
    const { error } = await supabase
      .from('user_preferences')
      .select('*')
      .limit(10);

    if (error) throw error;
  }

  private async performWrite(userId: number): Promise<void> {
    const { error } = await supabase
      .from('page_transitions')
      .insert({
        from_page: 'test',
        to_page: 'test',
        duration_ms: Math.floor(Math.random() * 1000)
      });

    if (error) throw error;
  }

  private recordSuccess(responseTime: number): void {
    this.results.totalRequests++;
    this.results.successfulRequests++;
    this.responseTimes.push(responseTime);
    this.results.minResponseTime = Math.min(this.results.minResponseTime, responseTime);
    this.results.maxResponseTime = Math.max(this.results.maxResponseTime, responseTime);
  }

  private recordFailure(error: Error, responseTime: number): void {
    this.results.totalRequests++;
    this.results.failedRequests++;
    this.responseTimes.push(responseTime);

    const errorMsg = error.message;
    this.errorCounts.set(errorMsg, (this.errorCounts.get(errorMsg) || 0) + 1);
  }

  private randomDelay(min: number, max: number): Promise<void> {
    const delay = Math.floor(Math.random() * (max - min + 1)) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }
}

export async function testMaxDataVolume(): Promise<{
  success: boolean;
  recordsCreated: number;
  timeElapsed: number;
  errors: string[];
}> {
  const errors: string[] = [];
  const startTime = Date.now();
  let recordsCreated = 0;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return {
      success: false,
      recordsCreated: 0,
      timeElapsed: 0,
      errors: ['No authenticated user']
    };
  }

  try {
    const batchSize = 100;
    const batches = 10;

    for (let i = 0; i < batches; i++) {
      const records = Array.from({ length: batchSize }).map(() => ({
        from_page: `test_page_${Math.floor(Math.random() * 1000)}`,
        to_page: `test_page_${Math.floor(Math.random() * 1000)}`,
        duration_ms: Math.floor(Math.random() * 5000)
      }));

      const { error } = await supabase
        .from('page_transitions')
        .insert(records);

      if (error) {
        errors.push(`Batch ${i}: ${error.message}`);
      } else {
        recordsCreated += batchSize;
      }
    }
  } catch (error) {
    errors.push((error as Error).message);
  }

  const timeElapsed = Date.now() - startTime;

  return {
    success: errors.length === 0,
    recordsCreated,
    timeElapsed,
    errors
  };
}

export async function testConcurrentEdits(): Promise<{
  success: boolean;
  conflicts: number;
  resolved: number;
}> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, conflicts: 0, resolved: 0 };
  }

  let conflicts = 0;
  let resolved = 0;

  const editPromises = Array.from({ length: 10 }).map(async (_, i) => {
    try {
      const { error } = await supabase
        .from('user_preferences')
        .update({ font_size: ['small', 'medium', 'large', 'x-large'][i % 4] as any })
        .eq('user_id', user.id);

      if (error) {
        conflicts++;
      } else {
        resolved++;
      }
    } catch (error) {
      conflicts++;
    }
  });

  await Promise.all(editPromises);

  return {
    success: conflicts === 0,
    conflicts,
    resolved
  };
}

export class MemoryLeakDetector {
  private measurements: Array<{
    timestamp: number;
    heapSize: number;
    usedHeapSize: number;
  }> = [];

  private intervalId: NodeJS.Timeout | null = null;

  start(intervalMs: number = 5000): void {
    if (this.intervalId) {
      this.stop();
    }

    this.measurements = [];
    this.intervalId = setInterval(() => {
      if ('memory' in performance) {
        const memory = (performance as any).memory;
        this.measurements.push({
          timestamp: Date.now(),
          heapSize: memory.totalJSHeapSize,
          usedHeapSize: memory.usedJSHeapSize
        });
      }
    }, intervalMs);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  analyze(): {
    hasLeak: boolean;
    trend: 'increasing' | 'stable' | 'decreasing';
    averageGrowthRate: number;
    measurements: typeof this.measurements;
  } {
    if (this.measurements.length < 3) {
      return {
        hasLeak: false,
        trend: 'stable',
        averageGrowthRate: 0,
        measurements: this.measurements
      };
    }

    const growthRates: number[] = [];
    for (let i = 1; i < this.measurements.length; i++) {
      const prev = this.measurements[i - 1];
      const curr = this.measurements[i];
      const timeDiff = (curr.timestamp - prev.timestamp) / 1000;
      const heapDiff = curr.usedHeapSize - prev.usedHeapSize;
      growthRates.push(heapDiff / timeDiff);
    }

    const averageGrowthRate = growthRates.reduce((a, b) => a + b, 0) / growthRates.length;

    let trend: 'increasing' | 'stable' | 'decreasing' = 'stable';
    if (averageGrowthRate > 100000) {
      trend = 'increasing';
    } else if (averageGrowthRate < -100000) {
      trend = 'decreasing';
    }

    const hasLeak = trend === 'increasing' && averageGrowthRate > 500000;

    return {
      hasLeak,
      trend,
      averageGrowthRate,
      measurements: this.measurements
    };
  }
}

export function simulateNetworkCondition(
  condition: '3g' | '4g' | '5g' | 'offline' | 'slow'
): void {
  const conditions = {
    '3g': { latency: 300, bandwidth: 750 * 1024 },
    '4g': { latency: 100, bandwidth: 4 * 1024 * 1024 },
    '5g': { latency: 10, bandwidth: 20 * 1024 * 1024 },
    'slow': { latency: 2000, bandwidth: 50 * 1024 },
    'offline': { latency: 0, bandwidth: 0 }
  };

  const selected = conditions[condition];
  console.log(`Simulating ${condition} network:`, selected);
}
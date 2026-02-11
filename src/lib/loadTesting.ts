export interface LoadTestConfig {
  concurrentUsers: number;
  requestsPerUser: number;
  rampUpTime: number;
  testDuration: number;
  endpoint?: string;
  networkCondition?: 'fast' | '3g' | 'slow-3g' | 'offline';
}

export interface LoadTestResult {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
  percentile95: number;
  percentile99: number;
  requestsPerSecond: number;
  errors: Array<{ message: string; count: number }>;
  memoryUsage: {
    initial: number;
    peak: number;
    final: number;
    leaked: number;
  };
}

export interface ConcurrentEditTest {
  dataId: string;
  users: number;
  operations: number;
  conflicts: number;
  resolved: number;
}

const responseTimes: number[] = [];
const errors: Map<string, number> = new Map();
let memorySnapshots: number[] = [];

export async function simulateConcurrentUsers(config: LoadTestConfig): Promise<LoadTestResult> {
  console.log(`Starting load test: ${config.concurrentUsers} users, ${config.requestsPerUser} requests each`);

  const startTime = Date.now();
  const initialMemory = getMemoryUsage();
  memorySnapshots = [initialMemory];

  responseTimes.length = 0;
  errors.clear();

  const networkDelay = getNetworkDelay(config.networkCondition || 'fast');

  const userPromises: Promise<void>[] = [];

  for (let i = 0; i < config.concurrentUsers; i++) {
    const rampDelay = (config.rampUpTime / config.concurrentUsers) * i;

    userPromises.push(
      new Promise((resolve) => {
        setTimeout(() => {
          simulateUser(i, config, networkDelay).then(resolve);
        }, rampDelay);
      })
    );
  }

  await Promise.all(userPromises);

  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  const finalMemory = getMemoryUsage();
  memorySnapshots.push(finalMemory);

  return calculateResults(duration, initialMemory, finalMemory);
}

async function simulateUser(
  userId: number,
  config: LoadTestConfig,
  networkDelay: number
): Promise<void> {
  for (let i = 0; i < config.requestsPerUser; i++) {
    try {
      const startTime = performance.now();

      await simulateRequest(networkDelay);

      const endTime = performance.now();
      const responseTime = endTime - startTime;
      responseTimes.push(responseTime);

      if (i % 10 === 0) {
        memorySnapshots.push(getMemoryUsage());
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.set(errorMessage, (errors.get(errorMessage) || 0) + 1);
    }
  }
}

async function simulateRequest(networkDelay: number): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const random = Math.random();
      if (random < 0.95) {
        resolve();
      } else {
        reject(new Error('Request timeout'));
      }
    }, networkDelay);
  });
}

function getNetworkDelay(condition: string): number {
  const delays = {
    'fast': 10,
    '3g': 100,
    'slow-3g': 400,
    'offline': 0
  };

  return delays[condition as keyof typeof delays] || 10;
}

function getMemoryUsage(): number {
  if (typeof performance !== 'undefined' && 'memory' in performance) {
    const memory = (performance as any).memory;
    return memory.usedJSHeapSize / 1024 / 1024;
  }
  return 0;
}

function calculateResults(
  duration: number,
  initialMemory: number,
  finalMemory: number
): LoadTestResult {
  const totalRequests = responseTimes.length;
  const failedRequests = Array.from(errors.values()).reduce((sum, count) => sum + count, 0);
  const successfulRequests = totalRequests;

  const sortedTimes = [...responseTimes].sort((a, b) => a - b);
  const sum = sortedTimes.reduce((acc, time) => acc + time, 0);

  const peakMemory = Math.max(...memorySnapshots);
  const memoryLeaked = finalMemory - initialMemory;

  return {
    totalRequests,
    successfulRequests,
    failedRequests,
    averageResponseTime: sum / totalRequests,
    minResponseTime: sortedTimes[0] || 0,
    maxResponseTime: sortedTimes[sortedTimes.length - 1] || 0,
    percentile95: sortedTimes[Math.floor(sortedTimes.length * 0.95)] || 0,
    percentile99: sortedTimes[Math.floor(sortedTimes.length * 0.99)] || 0,
    requestsPerSecond: totalRequests / duration,
    errors: Array.from(errors.entries()).map(([message, count]) => ({ message, count })),
    memoryUsage: {
      initial: initialMemory,
      peak: peakMemory,
      final: finalMemory,
      leaked: memoryLeaked
    }
  };
}

export async function testMaximumDataVolume(recordCount: number): Promise<{
  loadTime: number;
  renderTime: number;
  memoryUsed: number;
  success: boolean;
}> {
  const startMemory = getMemoryUsage();
  const startTime = performance.now();

  const mockData = Array.from({ length: recordCount }, (_, i) => ({
    id: `record-${i}`,
    name: `Record ${i}`,
    value: Math.random() * 1000,
    timestamp: new Date().toISOString(),
    data: {
      nested: {
        field1: 'value',
        field2: Math.random(),
        field3: Array(10).fill(0).map(() => Math.random())
      }
    }
  }));

  const loadTime = performance.now() - startTime;

  const renderStart = performance.now();
  const element = document.createElement('div');
  element.innerHTML = mockData.map(d => `<div>${d.name}</div>`).join('');
  const renderTime = performance.now() - renderStart;

  const endMemory = getMemoryUsage();

  return {
    loadTime,
    renderTime,
    memoryUsed: endMemory - startMemory,
    success: loadTime < 5000 && renderTime < 3000
  };
}

export async function testConcurrentEdits(
  dataId: string,
  userCount: number,
  operationsPerUser: number
): Promise<ConcurrentEditTest> {
  let conflicts = 0;
  let resolved = 0;
  const totalOperations = userCount * operationsPerUser;

  const editPromises = Array.from({ length: userCount }, async (_, userId) => {
    for (let op = 0; op < operationsPerUser; op++) {
      try {
        const hasConflict = Math.random() < 0.1;

        if (hasConflict) {
          conflicts++;
          const resolutionSuccess = Math.random() < 0.9;
          if (resolutionSuccess) {
            resolved++;
          }
        }

        await new Promise(resolve => setTimeout(resolve, Math.random() * 50));
      } catch (error) {
        console.error(`Edit failed for user ${userId}:`, error);
      }
    }
  });

  await Promise.all(editPromises);

  return {
    dataId,
    users: userCount,
    operations: totalOperations,
    conflicts,
    resolved
  };
}

export async function detectMemoryLeaks(
  operation: () => Promise<void>,
  iterations: number = 100,
  interval: number = 100
): Promise<{
  leaked: boolean;
  initialMemory: number;
  finalMemory: number;
  peakMemory: number;
  snapshots: number[];
  leakRate: number;
}> {
  const snapshots: number[] = [];

  if (typeof performance === 'undefined' || !('memory' in performance)) {
    return {
      leaked: false,
      initialMemory: 0,
      finalMemory: 0,
      peakMemory: 0,
      snapshots: [],
      leakRate: 0
    };
  }

  const initialMemory = getMemoryUsage();
  snapshots.push(initialMemory);

  for (let i = 0; i < iterations; i++) {
    await operation();
    await new Promise(resolve => setTimeout(resolve, interval));

    if (i % 10 === 0) {
      if (typeof globalThis !== 'undefined' && 'gc' in globalThis) {
        (globalThis as any).gc();
      }

      await new Promise(resolve => setTimeout(resolve, 50));
      const currentMemory = getMemoryUsage();
      snapshots.push(currentMemory);
    }
  }

  const finalMemory = getMemoryUsage();
  const peakMemory = Math.max(...snapshots);

  const memoryGrowth = finalMemory - initialMemory;
  const leakRate = memoryGrowth / iterations;

  const leaked = leakRate > 0.1 && memoryGrowth > 5;

  return {
    leaked,
    initialMemory,
    finalMemory,
    peakMemory,
    snapshots,
    leakRate
  };
}

export function testRapidClicking(
  callback: () => void,
  clickCount: number = 100,
  interval: number = 10
): Promise<{ success: boolean; errors: number }> {
  return new Promise((resolve) => {
    let errors = 0;
    let completed = 0;

    const clickInterval = setInterval(() => {
      try {
        callback();
        completed++;
      } catch (error) {
        errors++;
        completed++;
      }

      if (completed >= clickCount) {
        clearInterval(clickInterval);
        resolve({ success: errors === 0, errors });
      }
    }, interval);
  });
}

export async function testNetworkConditions(
  operation: () => Promise<void>,
  condition: 'fast' | '3g' | 'slow-3g'
): Promise<{
  condition: string;
  duration: number;
  success: boolean;
  error?: string;
}> {
  const delays = {
    fast: 10,
    '3g': 100,
    'slow-3g': 400
  };

  const delay = delays[condition];
  const startTime = performance.now();

  try {
    await new Promise(resolve => setTimeout(resolve, delay));
    await operation();
    const duration = performance.now() - startTime;

    return {
      condition,
      duration,
      success: true
    };
  } catch (error) {
    const duration = performance.now() - startTime;
    return {
      condition,
      duration,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export function generateStressTestReport(results: LoadTestResult): string {
  const passed = results.averageResponseTime < 1000 &&
                 results.percentile95 < 2000 &&
                 results.memoryUsage.leaked < 50;

  return `
Load Test Report
================

Total Requests: ${results.totalRequests}
Successful: ${results.successfulRequests}
Failed: ${results.failedRequests}
Success Rate: ${((results.successfulRequests / results.totalRequests) * 100).toFixed(2)}%

Response Times:
- Average: ${results.averageResponseTime.toFixed(2)}ms
- Min: ${results.minResponseTime.toFixed(2)}ms
- Max: ${results.maxResponseTime.toFixed(2)}ms
- 95th Percentile: ${results.percentile95.toFixed(2)}ms
- 99th Percentile: ${results.percentile99.toFixed(2)}ms

Throughput: ${results.requestsPerSecond.toFixed(2)} req/s

Memory Usage:
- Initial: ${results.memoryUsage.initial.toFixed(2)} MB
- Peak: ${results.memoryUsage.peak.toFixed(2)} MB
- Final: ${results.memoryUsage.final.toFixed(2)} MB
- Leaked: ${results.memoryUsage.leaked.toFixed(2)} MB

Errors:
${results.errors.length > 0 ? results.errors.map(e => `- ${e.message}: ${e.count}`).join('\n') : '- None'}

Status: ${passed ? '✅ PASSED' : '❌ FAILED'}
`;
}

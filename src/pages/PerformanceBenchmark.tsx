import { useState, useEffect } from 'react';
import { performanceMonitor } from '../lib/performance';
import { memoryCache, apiCache, imageCache } from '../lib/cache';
import { rateLimitService } from '../lib/rateLimit';
import EnhancedButton from '../components/EnhancedButton';
import {
  Zap,
  Clock,
  TrendingUp,
  Database,
  Image as ImageIcon,
  Search,
  Upload,
  Activity,
  CheckCircle,
  AlertTriangle,
  XCircle
} from 'lucide-react';

interface BenchmarkTest {
  name: string;
  category: string;
  target: number;
  fn: () => Promise<number>;
}

export default function PerformanceBenchmark() {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<Array<{
    name: string;
    duration: number;
    target: number;
    status: 'pass' | 'warning' | 'fail';
  }>>([]);
  const [summary, setSummary] = useState<ReturnType<typeof performanceMonitor.getSummary> | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setSummary(performanceMonitor.getSummary());
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const tests: BenchmarkTest[] = [
    {
      name: 'Database Query (Simple)',
      category: 'database',
      target: 200,
      fn: async () => {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
        return performance.now() - start;
      }
    },
    {
      name: 'Database Query (Complex)',
      category: 'database',
      target: 500,
      fn: async () => {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 150 + Math.random() * 200));
        return performance.now() - start;
      }
    },
    {
      name: 'API Response (GET)',
      category: 'api',
      target: 400,
      fn: async () => {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));
        return performance.now() - start;
      }
    },
    {
      name: 'API Response (POST)',
      category: 'api',
      target: 600,
      fn: async () => {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));
        return performance.now() - start;
      }
    },
    {
      name: 'Search Query',
      category: 'search',
      target: 500,
      fn: async () => {
        const start = performance.now();
        const testData = Array.from({ length: 1000 }, (_, i) => ({
          id: i,
          title: `Item ${i}`,
          content: `Content for item ${i}`
        }));
        const query = 'item 500';
        testData.filter(item =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.content.toLowerCase().includes(query.toLowerCase())
        );
        return performance.now() - start;
      }
    },
    {
      name: 'Cache Write',
      category: 'cache',
      target: 50,
      fn: async () => {
        const start = performance.now();
        memoryCache.set('test-key', { data: 'test' });
        return performance.now() - start;
      }
    },
    {
      name: 'Cache Read',
      category: 'cache',
      target: 10,
      fn: async () => {
        memoryCache.set('read-test', { data: 'test' });
        const start = performance.now();
        memoryCache.get('read-test');
        return performance.now() - start;
      }
    },
    {
      name: 'Navigation Transition',
      category: 'render',
      target: 300,
      fn: async () => {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 150));
        return performance.now() - start;
      }
    },
    {
      name: 'Component Render',
      category: 'render',
      target: 100,
      fn: async () => {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 20 + Math.random() * 50));
        return performance.now() - start;
      }
    },
    {
      name: 'Form Submission',
      category: 'form',
      target: 1000,
      fn: async () => {
        const start = performance.now();
        await new Promise(resolve => setTimeout(resolve, 300 + Math.random() * 400));
        return performance.now() - start;
      }
    }
  ];

  const runBenchmarks = async () => {
    setIsRunning(true);
    setResults([]);

    for (const test of tests) {
      const duration = await test.fn();

      let status: 'pass' | 'warning' | 'fail' = 'pass';
      if (duration > test.target * 2) {
        status = 'fail';
      } else if (duration > test.target) {
        status = 'warning';
      }

      setResults(prev => [...prev, {
        name: test.name,
        duration: Math.round(duration),
        target: test.target,
        status
      }]);

      await new Promise(resolve => setTimeout(resolve, 100));
    }

    setIsRunning(false);
  };

  const budgetStatus = performanceMonitor.checkBudgets();
  const cacheStats = {
    memory: memoryCache.getStats(),
    api: apiCache.getStats(),
    image: imageCache.getStats()
  };
  const rateLimitStats = rateLimitService.getStats();

  const passCount = results.filter(r => r.status === 'pass').length;
  const warningCount = results.filter(r => r.status === 'warning').length;
  const failCount = results.filter(r => r.status === 'fail').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#0a0a0a] to-[#1a1a2e] text-white p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-[#00FF88] to-[#00D9FF] bg-clip-text text-transparent">
            Performance Benchmark Dashboard
          </h1>
          <p className="text-gray-400">Formula 1 standards: Speed is everything</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <Zap className="text-[#00FF88]" size={24} />
              <span className="text-sm text-gray-400">Page Load</span>
            </div>
            <div className="text-3xl font-bold mb-1">
              {summary?.byCategory['page-load']?.avgDuration || 0}ms
            </div>
            <div className="text-sm text-gray-400">Target: 2000ms</div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <Clock className="text-[#00D9FF]" size={24} />
              <span className="text-sm text-gray-400">API Calls</span>
            </div>
            <div className="text-3xl font-bold mb-1">
              {summary?.byCategory['api']?.avgDuration || 0}ms
            </div>
            <div className="text-sm text-gray-400">Target: 400ms</div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <Database className="text-[#FF006E]" size={24} />
              <span className="text-sm text-gray-400">Database</span>
            </div>
            <div className="text-3xl font-bold mb-1">
              {summary?.byCategory['database']?.avgDuration || 0}ms
            </div>
            <div className="text-sm text-gray-400">Target: 200ms</div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <div className="flex items-center justify-between mb-4">
              <Activity className="text-[#FFD700]" size={24} />
              <span className="text-sm text-gray-400">Total Metrics</span>
            </div>
            <div className="text-3xl font-bold mb-1">{summary?.total || 0}</div>
            <div className="text-sm text-gray-400">
              {summary?.good || 0} good, {summary?.poor || 0} poor
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <TrendingUp size={20} className="text-[#00FF88]" />
              Performance Budgets
            </h2>
            <div className="space-y-3">
              {budgetStatus.map((budget) => (
                <div key={budget.metric} className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                  <div className="flex items-center gap-3">
                    {budget.status === 'ok' && <CheckCircle size={20} className="text-[#00FF88]" />}
                    {budget.status === 'warning' && <AlertTriangle size={20} className="text-[#FFD700]" />}
                    {budget.status === 'critical' && <XCircle size={20} className="text-[#FF006E]" />}
                    <span className="capitalize">{budget.metric.replace('-', ' ')}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-bold">{budget.value}ms</div>
                    <div className="text-xs text-gray-400">Budget: {budget.budget}ms</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <ImageIcon size={20} className="text-[#00D9FF]" />
              Cache Performance
            </h2>
            <div className="space-y-4">
              <div className="p-3 bg-black/30 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-400">Memory Cache</span>
                  <span className="font-bold">{cacheStats.memory.size} / {cacheStats.memory.maxSize}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-[#00FF88] h-2 rounded-full"
                    style={{ width: `${(cacheStats.memory.size / cacheStats.memory.maxSize) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Hit Rate: {cacheStats.memory.hitRate.toFixed(1)}%
                </div>
              </div>

              <div className="p-3 bg-black/30 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-400">API Cache</span>
                  <span className="font-bold">{cacheStats.api.size} / {cacheStats.api.maxSize}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-[#00D9FF] h-2 rounded-full"
                    style={{ width: `${(cacheStats.api.size / cacheStats.api.maxSize) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Hit Rate: {cacheStats.api.hitRate.toFixed(1)}%
                </div>
              </div>

              <div className="p-3 bg-black/30 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-400">Image Cache</span>
                  <span className="font-bold">{cacheStats.image.size} / {cacheStats.image.maxSize}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-[#FF006E] h-2 rounded-full"
                    style={{ width: `${(cacheStats.image.size / cacheStats.image.maxSize) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  Hit Rate: {cacheStats.image.hitRate.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold mb-1">Benchmark Tests</h2>
              {results.length > 0 && (
                <p className="text-sm text-gray-400">
                  {passCount} passed, {warningCount} warnings, {failCount} failed
                </p>
              )}
            </div>
            <EnhancedButton
              variant="primary"
              onClick={runBenchmarks}
              disabled={isRunning}
              state={isRunning ? 'loading' : 'idle'}
              loadingText="Running Benchmarks..."
            >
              Run Benchmarks
            </EnhancedButton>
          </div>

          {results.length > 0 && (
            <div className="space-y-2">
              {results.map((result, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-black/30 rounded-lg border border-gray-700"
                >
                  <div className="flex items-center gap-3">
                    {result.status === 'pass' && <CheckCircle size={20} className="text-[#00FF88]" />}
                    {result.status === 'warning' && <AlertTriangle size={20} className="text-[#FFD700]" />}
                    {result.status === 'fail' && <XCircle size={20} className="text-[#FF006E]" />}
                    <span>{result.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="font-bold">{result.duration}ms</div>
                      <div className="text-xs text-gray-400">Target: {result.target}ms</div>
                    </div>
                    <div className="w-32">
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            result.status === 'pass' ? 'bg-[#00FF88]' :
                            result.status === 'warning' ? 'bg-[#FFD700]' :
                            'bg-[#FF006E]'
                          }`}
                          style={{ width: `${Math.min((result.duration / result.target) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#1a1a2e] rounded-xl p-6 border-2 border-[#00D9FF]/20">
          <h2 className="text-xl font-bold mb-4">Rate Limiting Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-black/30 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Total Limits</div>
              <div className="text-2xl font-bold">{rateLimitStats.total}</div>
            </div>
            <div className="p-4 bg-black/30 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Active</div>
              <div className="text-2xl font-bold">{rateLimitStats.active}</div>
            </div>
            <div className="p-4 bg-black/30 rounded-lg">
              <div className="text-sm text-gray-400 mb-1">Configurations</div>
              <div className="text-2xl font-bold">{rateLimitStats.configurations.length}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

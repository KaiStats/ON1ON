#!/usr/bin/env node

/**
 * Concurrent Users Load Testing Script
 *
 * Simulates various load scenarios:
 * - 100 users: Baseline
 * - 1,000 users: Peak traffic
 * - 10,000 users: Viral scenario
 * - 50,000 users: Championship final
 */

const https = require('https');
const http = require('http');

const SITE_URL = process.env.SITE_URL || 'https://on1on.live';
const USE_HTTPS = SITE_URL.startsWith('https');

class LoadTester {
  constructor(url) {
    this.url = url;
    this.results = [];
    this.errors = [];
    this.startTime = 0;
    this.endTime = 0;
  }

  async makeRequest(userId) {
    return new Promise((resolve) => {
      const startTime = Date.now();
      const protocol = USE_HTTPS ? https : http;

      const req = protocol.get(this.url, {
        headers: {
          'User-Agent': `LoadTest-User-${userId}`,
        }
      }, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          const endTime = Date.now();
          const responseTime = endTime - startTime;

          resolve({
            success: res.statusCode === 200,
            statusCode: res.statusCode,
            responseTime,
            contentLength: Buffer.byteLength(data),
          });
        });
      });

      req.on('error', (error) => {
        const endTime = Date.now();
        resolve({
          success: false,
          statusCode: 0,
          responseTime: endTime - startTime,
          error: error.message,
        });
      });

      req.setTimeout(30000, () => {
        req.destroy();
        resolve({
          success: false,
          statusCode: 0,
          responseTime: 30000,
          error: 'Timeout',
        });
      });
    });
  }

  async runTest(userCount, scenario, maxConcurrent = 50) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`🔥 Load Test: ${scenario}`);
    console.log(`${'='.repeat(60)}`);
    console.log(`   Target Users: ${userCount.toLocaleString()}`);
    console.log(`   Max Concurrent: ${maxConcurrent}`);
    console.log(`   URL: ${this.url}\n`);

    this.results = [];
    this.errors = [];
    this.startTime = Date.now();

    // For realistic testing, we'll batch requests
    const batches = Math.ceil(userCount / maxConcurrent);
    let completedRequests = 0;

    for (let batch = 0; batch < batches; batch++) {
      const batchStart = batch * maxConcurrent;
      const batchEnd = Math.min(batchStart + maxConcurrent, userCount);
      const batchSize = batchEnd - batchStart;

      // Show progress
      const progress = ((completedRequests / userCount) * 100).toFixed(1);
      process.stdout.write(`\r   Progress: ${progress}% [${completedRequests}/${userCount} requests]`);

      const batchPromises = [];
      for (let i = batchStart; i < batchEnd; i++) {
        batchPromises.push(this.makeRequest(i));
      }

      const batchResults = await Promise.all(batchPromises);

      batchResults.forEach(result => {
        if (result.success) {
          this.results.push(result);
        } else {
          this.errors.push(result);
        }
      });

      completedRequests += batchSize;

      // Small delay between batches to avoid overwhelming the server
      if (batch < batches - 1) {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }

    this.endTime = Date.now();

    console.log(`\r   Progress: 100% [${userCount}/${userCount} requests] ✓\n`);

    return this.generateReport(userCount, scenario);
  }

  generateReport(userCount, scenario) {
    const totalDuration = this.endTime - this.startTime;
    const totalRequests = this.results.length + this.errors.length;
    const successRate = (this.results.length / totalRequests) * 100;

    const responseTimes = this.results.map(r => r.responseTime);
    const avgResponseTime = responseTimes.length > 0
      ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
      : 0;
    const maxResponseTime = responseTimes.length > 0 ? Math.max(...responseTimes) : 0;
    const minResponseTime = responseTimes.length > 0 ? Math.min(...responseTimes) : 0;
    const requestsPerSecond = (totalRequests / totalDuration) * 1000;

    // Calculate percentiles
    const sortedTimes = [...responseTimes].sort((a, b) => a - b);
    const p50 = sortedTimes[Math.floor(sortedTimes.length * 0.50)] || 0;
    const p95 = sortedTimes[Math.floor(sortedTimes.length * 0.95)] || 0;
    const p99 = sortedTimes[Math.floor(sortedTimes.length * 0.99)] || 0;

    // Print results
    console.log(`📊 Results:\n`);
    console.log(`   Scenario: ${scenario}`);
    console.log(`   Target Users: ${userCount.toLocaleString()}`);
    console.log(`   Test Duration: ${(totalDuration / 1000).toFixed(2)}s`);
    console.log(`   Total Requests: ${totalRequests.toLocaleString()}`);
    console.log(`   Successful: ${this.results.length.toLocaleString()} (${successRate.toFixed(2)}%)`);
    console.log(`   Failed: ${this.errors.length.toLocaleString()}`);
    console.log(`   Throughput: ${requestsPerSecond.toFixed(2)} req/s\n`);

    console.log(`   Response Times:`);
    console.log(`   ├─ Average: ${Math.round(avgResponseTime)}ms ${this.gradeTime(avgResponseTime)}`);
    console.log(`   ├─ Min: ${Math.round(minResponseTime)}ms`);
    console.log(`   ├─ Max: ${Math.round(maxResponseTime)}ms`);
    console.log(`   ├─ p50 (median): ${Math.round(p50)}ms`);
    console.log(`   ├─ p95: ${Math.round(p95)}ms`);
    console.log(`   └─ p99: ${Math.round(p99)}ms\n`);

    // Performance grade
    const grade = this.calculateGrade(successRate, avgResponseTime);
    console.log(`   🏆 Performance Grade: ${grade}\n`);

    // Error breakdown
    if (this.errors.length > 0) {
      console.log(`   ⚠️  Error Breakdown:`);
      const errorTypes = {};
      this.errors.forEach(error => {
        const type = error.error || `HTTP ${error.statusCode}`;
        errorTypes[type] = (errorTypes[type] || 0) + 1;
      });
      Object.entries(errorTypes).forEach(([type, count]) => {
        console.log(`      - ${type}: ${count}`);
      });
      console.log('');
    }

    return {
      scenario,
      userCount,
      duration: totalDuration,
      totalRequests,
      successRate,
      avgResponseTime,
      minResponseTime,
      maxResponseTime,
      p50,
      p95,
      p99,
      requestsPerSecond,
      grade,
      errors: this.errors.length,
    };
  }

  gradeTime(time) {
    if (time < 200) return '🟢 Excellent';
    if (time < 500) return '🟢 Great';
    if (time < 1000) return '🟡 Good';
    if (time < 2000) return '🟠 Fair';
    return '🔴 Poor';
  }

  calculateGrade(successRate, avgResponseTime) {
    if (successRate >= 99.5 && avgResponseTime < 200) return 'A+';
    if (successRate >= 99 && avgResponseTime < 500) return 'A';
    if (successRate >= 98 && avgResponseTime < 1000) return 'A-';
    if (successRate >= 95 && avgResponseTime < 2000) return 'B';
    if (successRate >= 90 && avgResponseTime < 3000) return 'C';
    if (successRate >= 80 && avgResponseTime < 5000) return 'D';
    return 'F';
  }
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log('🚀 Concurrent Users Load Testing Suite');
  console.log('='.repeat(60));
  console.log(`   Testing: ${SITE_URL}`);
  console.log(`   Date: ${new Date().toISOString()}`);
  console.log('='.repeat(60));

  const tester = new LoadTester(SITE_URL);

  const scenarios = [
    { users: 100, name: 'Baseline (100 users)', concurrent: 20 },
    { users: 1000, name: 'Peak Traffic (1,000 users)', concurrent: 50 },
    { users: 10000, name: 'Viral Scenario (10,000 users)', concurrent: 100 },
    { users: 50000, name: 'Championship Final (50,000 users)', concurrent: 200 },
  ];

  const allResults = [];

  // Check if we should run full test or quick test
  const mode = process.argv[2] || 'quick';

  if (mode === 'quick') {
    console.log('\n   Mode: Quick Test (reduced load)');
    console.log('   For full test, run: node scripts/load-test.cjs full\n');

    // Run reduced tests for CI/CD
    const quickScenarios = [
      { users: 50, name: 'Quick Baseline (50 users)', concurrent: 10 },
      { users: 100, name: 'Quick Peak (100 users)', concurrent: 20 },
    ];

    for (const scenario of quickScenarios) {
      const result = await tester.runTest(scenario.users, scenario.name, scenario.concurrent);
      allResults.push(result);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  } else {
    console.log('\n   Mode: Full Load Test\n');

    for (const scenario of scenarios) {
      const result = await tester.runTest(scenario.users, scenario.name, scenario.concurrent);
      allResults.push(result);
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📈 SUMMARY REPORT');
  console.log('='.repeat(60));
  console.log('\n┌───────────────────────────┬──────────┬───────────┬─────────────┬──────────┐');
  console.log('│ Scenario                  │ Users    │ Avg Time  │ Success %   │ Grade    │');
  console.log('├───────────────────────────┼──────────┼───────────┼─────────────┼──────────┤');

  allResults.forEach(result => {
    const scenarioStr = result.scenario.padEnd(25);
    const userStr = result.userCount.toLocaleString().padEnd(8);
    const timeStr = `${Math.round(result.avgResponseTime)}ms`.padEnd(9);
    const successStr = `${result.successRate.toFixed(1)}%`.padEnd(11);
    const gradeStr = result.grade.padEnd(8);

    console.log(`│ ${scenarioStr} │ ${userStr} │ ${timeStr} │ ${successStr} │ ${gradeStr} │`);
  });

  console.log('└───────────────────────────┴──────────┴───────────┴─────────────┴──────────┘');

  // Recommendations
  console.log('\n🎯 Performance Analysis:\n');

  const avgGrade = allResults.reduce((sum, r) => {
    const grades = { 'A+': 4.3, 'A': 4.0, 'A-': 3.7, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0.0 };
    return sum + (grades[r.grade] || 0);
  }, 0) / allResults.length;

  if (avgGrade >= 4.0) {
    console.log('   ✅ Outstanding Performance!');
    console.log('      Your system handles all load scenarios exceptionally well.');
    console.log('      Response times are fast and success rates are high.');
  } else if (avgGrade >= 3.0) {
    console.log('   ✅ Good Performance');
    console.log('      Your system handles most scenarios well.');
    console.log('      Consider optimization for highest load scenarios.');
  } else if (avgGrade >= 2.0) {
    console.log('   ⚠️  Moderate Performance');
    console.log('      Consider implementing:');
    console.log('         - CDN for static assets');
    console.log('         - Database connection pooling');
    console.log('         - Server-side caching');
  } else {
    console.log('   🔴 Performance Needs Improvement');
    console.log('      Recommended actions:');
    console.log('         - Enable CDN and edge caching');
    console.log('         - Optimize database queries');
    console.log('         - Implement rate limiting');
    console.log('         - Consider horizontal scaling');
  }

  console.log('\n' + '='.repeat(60) + '\n');

  // Exit with appropriate code
  const overallSuccess = allResults.every(r => r.successRate >= 90 && r.avgResponseTime < 5000);
  process.exit(overallSuccess ? 0 : 1);
}

// Run the tests
main().catch(error => {
  console.error('\n❌ Load test failed:', error.message);
  process.exit(1);
});

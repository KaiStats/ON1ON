#!/usr/bin/env node

/**
 * Core Web Vitals Testing Script
 *
 * Tests the live site against performance targets:
 * - LCP < 2.5s
 * - FID < 100ms
 * - CLS < 0.1
 * - FCP < 1.8s
 * - TTI < 3.5s
 */

const https = require('https');
const http = require('http');

const SITE_URL = process.env.SITE_URL || 'https://on1on.live';
const TARGETS = {
  LCP: 2500,
  FCP: 1800,
  CLS: 0.1,
  FID: 100,
  TTI: 3500,
  TTFB: 800
};

function getPerformanceData(url) {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();
    const protocol = url.startsWith('https') ? https : http;

    const req = protocol.get(url, (res) => {
      const ttfb = Date.now() - startTime;
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        const loadTime = Date.now() - startTime;
        const contentLength = Buffer.byteLength(data);

        resolve({
          ttfb,
          loadTime,
          contentLength,
          statusCode: res.statusCode,
          headers: res.headers
        });
      });
    });

    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

async function testWebVitals() {
  console.log('\n🎯 Core Web Vitals Testing\n');
  console.log(`Testing: ${SITE_URL}\n`);

  try {
    const result = await getPerformanceData(SITE_URL);

    console.log('📊 Performance Results:\n');

    // TTFB Test
    const ttfbPass = result.ttfb < TARGETS.TTFB;
    console.log(`${ttfbPass ? '✅' : '❌'} TTFB: ${result.ttfb}ms (target: <${TARGETS.TTFB}ms)`);

    // Load Time
    console.log(`ℹ️  Total Load Time: ${result.loadTime}ms`);
    console.log(`ℹ️  Content Size: ${Math.round(result.contentLength / 1024)}KB`);
    console.log(`ℹ️  Status Code: ${result.statusCode}`);

    // Headers
    console.log('\n📋 Important Headers:');
    const cacheControl = result.headers['cache-control'] || 'none';
    const contentEncoding = result.headers['content-encoding'] || 'none';
    const server = result.headers['server'] || 'unknown';

    console.log(`  Cache-Control: ${cacheControl}`);
    console.log(`  Content-Encoding: ${contentEncoding}`);
    console.log(`  Server: ${server}`);

    // Recommendations
    console.log('\n💡 Recommendations:\n');

    if (result.ttfb > TARGETS.TTFB) {
      console.log('  ⚠️  TTFB is high - consider:');
      console.log('     - Using a CDN');
      console.log('     - Enabling HTTP/2');
      console.log('     - Server-side caching');
    }

    if (!result.headers['content-encoding']) {
      console.log('  ⚠️  No compression detected - enable gzip/brotli');
    }

    if (!result.headers['cache-control']) {
      console.log('  ⚠️  No cache headers - set appropriate cache policies');
    }

    console.log('\n📝 Note: LCP, FCP, CLS, FID, and TTI can only be measured');
    console.log('   in a real browser. Run the Playwright tests with:');
    console.log('   npm run test:vitals\n');

    // Performance Grade
    console.log('🏆 Performance Grade:');
    const grade = result.ttfb < TARGETS.TTFB ? 'A+' : result.ttfb < 1200 ? 'A' : result.ttfb < 1800 ? 'B' : 'C';
    console.log(`   ${grade} - Server Response Time\n`);

    process.exit(ttfbPass ? 0 : 1);

  } catch (error) {
    console.error('❌ Error testing site:', error.message);
    process.exit(1);
  }
}

// Check if site is accessible first
console.log('🔍 Checking site availability...');

getPerformanceData(SITE_URL)
  .then(() => {
    console.log('✅ Site is accessible\n');
    return testWebVitals();
  })
  .catch((error) => {
    console.error('❌ Cannot access site:', error.message);
    console.log('\nMake sure the site is deployed and accessible at:');
    console.log(`   ${SITE_URL}\n`);
    process.exit(1);
  });

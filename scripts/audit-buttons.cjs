#!/usr/bin/env node
/**
 * Button Integration Audit Script
 * Scans all TSX/JSX files to find buttons and verify they have proper handlers
 */

const fs = require('fs');
const path = require('path');

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function findButtons(dir, results = [], excludeDirs = ['node_modules', 'dist', '.git', 'build']) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      if (!excludeDirs.includes(file)) {
        findButtons(filePath, results, excludeDirs);
      }
    } else if (file.endsWith('.tsx') || file.endsWith('.jsx')) {
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');

      lines.forEach((line, index) => {
        // Match button tags
        if (line.includes('<button') || line.includes('<Button')) {
          const hasOnClick = line.includes('onClick') || line.includes('onPress') || line.includes('onTouchStart');
          const hasTypeSubmit = line.includes('type="submit"');
          const hasDisabled = line.includes('disabled');
          const hasAsChild = line.includes('asChild');
          const isCommented = line.trim().startsWith('//') || line.trim().startsWith('/*');

          // Check if this is a legitimate actionable button
          const hasHandler = hasOnClick || hasTypeSubmit || hasAsChild;

          results.push({
            file: path.relative('src', filePath),
            line: index + 1,
            code: line.trim(),
            hasHandler,
            hasOnClick,
            hasTypeSubmit,
            hasDisabled,
            hasAsChild,
            isCommented
          });
        }
      });
    }
  }

  return results;
}

function categorizeButtons(buttons) {
  const working = buttons.filter(b => b.hasHandler && !b.isCommented);
  const dead = buttons.filter(b => !b.hasHandler && !b.isCommented && !b.hasDisabled);
  const disabled = buttons.filter(b => b.hasDisabled && !b.isCommented);
  const commented = buttons.filter(b => b.isCommented);

  return { working, dead, disabled, commented };
}

function printReport(buttons) {
  const { working, dead, disabled, commented } = categorizeButtons(buttons);

  console.log(`\n${'='.repeat(80)}`);
  console.log(`${colors.cyan}Button Integration Audit Report${colors.reset}`);
  console.log(`${'='.repeat(80)}\n`);

  console.log(`${colors.blue}Total buttons found:${colors.reset} ${buttons.length}`);
  console.log(`${colors.green}Working buttons:${colors.reset} ${working.length}`);
  console.log(`${colors.red}Dead buttons (no handler):${colors.reset} ${dead.length}`);
  console.log(`${colors.yellow}Disabled buttons:${colors.reset} ${disabled.length}`);
  console.log(`${colors.magenta}Commented buttons:${colors.reset} ${commented.length}\n`);

  if (dead.length > 0) {
    console.log(`${colors.red}${'━'.repeat(80)}`);
    console.log(`DEAD BUTTONS - NEED FIXING (${dead.length})${colors.reset}`);
    console.log(`${colors.red}${'━'.repeat(80)}${colors.reset}\n`);

    dead.forEach((button, index) => {
      console.log(`${colors.yellow}${index + 1}. ${button.file}:${button.line}${colors.reset}`);
      console.log(`   ${button.code}`);
      console.log('');
    });
  } else {
    console.log(`${colors.green}✓ No dead buttons found! All buttons have proper handlers.${colors.reset}\n`);
  }

  // Show breakdown by file
  const fileStats = {};
  buttons.forEach(b => {
    if (!fileStats[b.file]) {
      fileStats[b.file] = { total: 0, working: 0, dead: 0 };
    }
    fileStats[b.file].total++;
    if (b.hasHandler && !b.isCommented) {
      fileStats[b.file].working++;
    } else if (!b.hasHandler && !b.isCommented && !b.hasDisabled) {
      fileStats[b.file].dead++;
    }
  });

  const filesWithIssues = Object.entries(fileStats)
    .filter(([_, stats]) => stats.dead > 0)
    .sort((a, b) => b[1].dead - a[1].dead);

  if (filesWithIssues.length > 0) {
    console.log(`${colors.red}${'━'.repeat(80)}`);
    console.log(`FILES WITH DEAD BUTTONS (${filesWithIssues.length})${colors.reset}`);
    console.log(`${colors.red}${'━'.repeat(80)}${colors.reset}\n`);

    filesWithIssues.forEach(([file, stats]) => {
      console.log(`${colors.yellow}${file}${colors.reset}`);
      console.log(`  Total: ${stats.total}, Working: ${colors.green}${stats.working}${colors.reset}, Dead: ${colors.red}${stats.dead}${colors.reset}\n`);
    });
  }

  // Summary
  console.log(`${'='.repeat(80)}`);
  console.log(`${colors.cyan}SUMMARY${colors.reset}`);
  console.log(`${'='.repeat(80)}\n`);

  const healthPercentage = ((working.length / buttons.length) * 100).toFixed(1);

  if (dead.length === 0) {
    console.log(`${colors.green}✓ Button Health: 100% - ALL BUTTONS FUNCTIONAL${colors.reset}`);
    console.log(`${colors.green}✓ Ready for production deployment${colors.reset}\n`);
  } else {
    console.log(`${colors.yellow}Button Health: ${healthPercentage}%${colors.reset}`);
    console.log(`${colors.red}⚠ ${dead.length} dead button(s) need fixing before deployment${colors.reset}\n`);
  }

  // Recommendations
  if (dead.length > 0) {
    console.log(`${colors.cyan}RECOMMENDATIONS:${colors.reset}\n`);
    console.log(`1. Add onClick handlers to all dead buttons`);
    console.log(`2. If button is part of a form, add type="submit"`);
    console.log(`3. If button is intentionally non-functional, add disabled={true}`);
    console.log(`4. Remove buttons that serve no purpose\n`);
  }

  return dead.length === 0;
}

function generateJSONReport(buttons, outputPath) {
  const { working, dead, disabled, commented } = categorizeButtons(buttons);

  const report = {
    timestamp: new Date().toISOString(),
    summary: {
      total: buttons.length,
      working: working.length,
      dead: dead.length,
      disabled: disabled.length,
      commented: commented.length,
      healthPercentage: ((working.length / buttons.length) * 100).toFixed(1)
    },
    deadButtons: dead.map(b => ({
      file: b.file,
      line: b.line,
      code: b.code
    })),
    filesWithIssues: {}
  };

  // Calculate files with issues
  buttons.forEach(b => {
    if (!report.filesWithIssues[b.file]) {
      report.filesWithIssues[b.file] = { total: 0, working: 0, dead: 0 };
    }
    report.filesWithIssues[b.file].total++;
    if (b.hasHandler && !b.isCommented) {
      report.filesWithIssues[b.file].working++;
    } else if (!b.hasHandler && !b.isCommented && !b.hasDisabled) {
      report.filesWithIssues[b.file].dead++;
    }
  });

  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
  console.log(`${colors.cyan}JSON report saved to: ${outputPath}${colors.reset}\n`);
}

// Main execution
console.log(`\n${colors.cyan}Starting Button Integration Audit...${colors.reset}\n`);

const srcDir = path.join(process.cwd(), 'src');

if (!fs.existsSync(srcDir)) {
  console.error(`${colors.red}Error: src directory not found${colors.reset}`);
  process.exit(1);
}

const buttons = findButtons(srcDir);

const allButtonsWorking = printReport(buttons);

// Generate JSON report
const reportsDir = path.join(process.cwd(), 'reports');
if (!fs.existsSync(reportsDir)) {
  fs.mkdirSync(reportsDir, { recursive: true });
}

const jsonReportPath = path.join(reportsDir, 'button-audit-report.json');
generateJSONReport(buttons, jsonReportPath);

// Exit with appropriate code
process.exit(allButtonsWorking ? 0 : 1);

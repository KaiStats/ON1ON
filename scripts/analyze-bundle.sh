#!/bin/bash

# Bundle Size Analysis Script
# Analyzes bundle sizes and generates reports

set -e

echo "================================================"
echo "  Bundle Size Analysis"
echo "================================================"
echo ""

# Build the project with analysis
echo "📦 Building project with bundle analysis..."
npm run build > /dev/null 2>&1

echo "✅ Build complete"
echo ""

# Extract bundle sizes
echo "📊 Analyzing bundle sizes..."
echo ""

# Parse dist directory for bundle sizes
cd dist/assets

echo "┌─────────────────────────────────────────────┬────────────┬──────────────┐"
echo "│ File                                        │ Raw Size   │ Gzipped      │"
echo "├─────────────────────────────────────────────┼────────────┼──────────────┤"

# Get the largest bundles
ls -lh *.js 2>/dev/null | sort -k5 -hr | head -10 | while read -r line; do
    filename=$(echo "$line" | awk '{print $9}')
    size=$(echo "$line" | awk '{print $5}')

    # Get gzipped size
    gzip_size=$(gzip -c "$filename" | wc -c | awk '{printf "%.2f KB", $1/1024}')

    # Truncate filename if too long
    display_name=$(echo "$filename" | cut -c1-43)

    printf "│ %-43s │ %-10s │ %-12s │\n" "$display_name" "$size" "$gzip_size"
done

echo "└─────────────────────────────────────────────┴────────────┴──────────────┘"
echo ""

# Calculate totals
echo "📈 Bundle Summary:"
echo ""

total_js=$(find . -name "*.js" -type f -exec wc -c {} + | awk 'END {printf "%.2f KB", $1/1024}')
total_css=$(find . -name "*.css" -type f -exec wc -c {} + | awk 'END {printf "%.2f KB", $1/1024}')
total_gzip=$(find . -name "*.js" -type f -exec gzip -c {} \; | wc -c | awk '{printf "%.2f KB", $1/1024}')

echo "  Total JS (raw):      $total_js"
echo "  Total CSS (raw):     $total_css"
echo "  Total JS (gzipped):  $total_gzip"
echo ""

# Check against targets
echo "🎯 Target Metrics:"
echo ""

# Convert gzip size to number for comparison
gzip_kb=$(find . -name "*.js" -type f -exec gzip -c {} \; | wc -c | awk '{print $1/1024}')

if (( $(echo "$gzip_kb < 450" | bc -l) )); then
    echo "  ✅ Initial JS: Under 450 KB target"
else
    echo "  ⚠️  Initial JS: Over 450 KB target (${gzip_kb} KB)"
fi

css_kb=$(find . -name "*.css" -type f -exec wc -c {} + | awk 'END {print $1/1024}')
if (( $(echo "$css_kb < 50" | bc -l) )); then
    echo "  ✅ Critical CSS: Under 50 KB target"
else
    echo "  ⚠️  Critical CSS: Over 50 KB target (${css_kb} KB)"
fi

echo ""

# Check if bundle-analysis.html exists
cd ../../
if [ -f "bundle-analysis.html" ]; then
    echo "📊 Visual bundle analysis generated: bundle-analysis.html"
    echo "   Open this file in a browser to see detailed breakdown"
else
    echo "⚠️  Visual bundle analysis not generated"
fi

echo ""
echo "================================================"
echo "  Analysis Complete"
echo "================================================"

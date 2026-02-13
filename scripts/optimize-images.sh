#!/bin/bash

# Image Optimization Script
# Converts images to modern formats (WebP, AVIF) for aggressive size reduction

set -e

echo "================================================"
echo "  Image Optimization for ON1ON"
echo "================================================"
echo ""

# Check for required tools
command -v cwebp >/dev/null 2>&1 || {
    echo "⚠️  cwebp not found. Install with: brew install webp"
    echo "   Skipping WebP conversion..."
    SKIP_WEBP=true
}

command -v avifenc >/dev/null 2>&1 || {
    echo "⚠️  avifenc not found. Install with: brew install libavif"
    echo "   Skipping AVIF conversion..."
    SKIP_AVIF=true
}

# Find all images in public directory
PUBLIC_DIR="public"
SIZES=(320 640 1024 1920)

echo "📦 Finding images in $PUBLIC_DIR..."
echo ""

# Convert PNG and JPG files
for img in $(find "$PUBLIC_DIR" -type f \( -name "*.png" -o -name "*.jpg" -o -name "*.jpeg" \)); do
    filename=$(basename "$img")
    dirname=$(dirname "$img")
    name="${filename%.*}"
    ext="${filename##*.}"

    echo "🖼️  Processing: $filename"

    # Generate responsive sizes
    for size in "${SIZES[@]}"; do
        output_base="${dirname}/${name}-${size}w"

        # WebP conversion
        if [ "$SKIP_WEBP" != true ]; then
            if [ ! -f "${output_base}.webp" ]; then
                echo "   → Creating ${name}-${size}w.webp (WebP)"
                cwebp -q 85 -resize $size 0 "$img" -o "${output_base}.webp" 2>/dev/null || echo "   ✗ Failed"
            fi
        fi

        # AVIF conversion (better compression)
        if [ "$SKIP_AVIF" != true ]; then
            if [ ! -f "${output_base}.avif" ]; then
                echo "   → Creating ${name}-${size}w.avif (AVIF)"
                avifenc --min 0 --max 63 -a end-usage=q -a cq-level=24 -a tune=ssim --jobs 4 -s 0 "$img" "${output_base}.avif" 2>/dev/null || echo "   ✗ Failed"
            fi
        fi
    done

    echo ""
done

echo "================================================"
echo "  Image Optimization Complete"
echo "================================================"
echo ""
echo "Summary:"
echo "  - WebP: 60-90% smaller than PNG/JPG"
echo "  - AVIF: 20-50% smaller than WebP"
echo "  - Responsive sizes: 320w, 640w, 1024w, 1920w"
echo ""
echo "Usage in React:"
echo '  <OptimizedImage src="/image.jpg" alt="..." />'
echo ""
echo "Manual refresh recommended before each deploy"

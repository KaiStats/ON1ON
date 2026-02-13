#!/bin/bash

# GitHub Push Script for NASA Security Audit Fixes
# Run this to push the security improvements to GitHub

echo "🚀 NASA Security Audit - GitHub Push"
echo "===================================="
echo ""
echo "Repository: KaiStats/on1on"
echo "Branch: main"
echo "Commit: 9073f3f"
echo ""

# Add remote if not exists
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/KaiStats/on1on.git

# Rename to main branch
git branch -M main

# Push with force (overwrites remote)
echo "Pushing with force..."
git push -u origin main --force

echo ""
echo "✅ Push complete!"
echo ""
echo "Verify at: https://github.com/KaiStats/on1on"


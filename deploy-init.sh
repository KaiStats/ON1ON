#!/bin/bash

# ON1ON Deployment Initialization Script
# This script helps you initialize Git and prepare for deployment

set -e

echo "🚀 ON1ON Deployment Initialization"
echo "=================================="
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first."
    exit 1
fi

# Initialize git if not already initialized
if [ ! -d .git ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already initialized"
fi

# Add all files
echo "📝 Adding files to Git..."
git add .

# Check if there are changes to commit
if git diff --staged --quiet; then
    echo "✅ No changes to commit"
else
    echo "💾 Committing changes..."
    git commit -m "Initial commit: ON1ON revenue analysis platform"
    echo "✅ Changes committed"
fi

echo ""
echo "=================================="
echo "✅ Initialization Complete!"
echo "=================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Create a GitHub repository at https://github.com/new"
echo "   - Repository name: on1on-live (or your preferred name)"
echo "   - Keep it private initially"
echo "   - DO NOT initialize with README, .gitignore, or license"
echo ""
echo "2. Run these commands (replace YOUR_USERNAME):"
echo "   git remote add origin https://github.com/YOUR_USERNAME/on1on-live.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. Follow the DEPLOYMENT_GUIDE.md for complete deployment instructions"
echo ""
echo "📚 Full guide: cat DEPLOYMENT_GUIDE.md"
echo ""

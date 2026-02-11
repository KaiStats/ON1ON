#!/bin/bash

# ON1ON GitHub Deployment Script
# Run this from your local machine with GitHub access

echo "🚀 Deploying ON1ON to GitHub..."

# Check if git is initialized
if [ ! -d .git ]; then
    echo "Initializing git repository..."
    git init
    git config user.email "deploy@on1on.live"
    git config user.name "ON1ON Deploy"
fi

# Add all files
echo "Adding files..."
git add .

# Commit changes
echo "Creating commit..."
git commit -m "Deploy: ON1ON production ready - $(date +%Y-%m-%d)" || echo "Nothing to commit"

# Rename to main branch
git branch -M main

# Add remote if not exists
if ! git remote | grep -q origin; then
    echo "Adding GitHub remote..."
    git remote add origin git@github.com:KaiStats/on1on-live.git
fi

# Force push to GitHub
echo "Pushing to GitHub..."
git push -u origin main --force

echo "✅ Deployment complete! Check your GitHub Actions for build status."
echo "🌐 Once deployed, your site will be live at: https://on1on.live"

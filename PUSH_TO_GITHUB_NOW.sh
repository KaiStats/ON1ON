#!/bin/bash

# WHITE SCREEN FIX - Push to GitHub

echo "================================================================"
echo "  WHITE SCREEN FIX - PUSHING TO GITHUB"
echo "================================================================"
echo ""

# Check if remote exists
if git remote | grep -q "origin"; then
    echo "✅ Remote 'origin' exists"
    git remote -v
    echo ""
    echo "Pushing to GitHub..."
    git push origin main 2>&1 || git push origin master 2>&1
else
    echo "❌ No remote repository configured"
    echo ""
    echo "TO PUSH TO GITHUB:"
    echo "1. Create a GitHub repository at: https://github.com/new"
    echo "2. Then run:"
    echo ""
    echo "   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git"
    echo "   git branch -M main"
    echo "   git push -u origin main"
    echo ""
    echo "OR if you already have a repo:"
    echo ""
    echo "   git remote add origin YOUR_GITHUB_REPO_URL"
    echo "   git push -u origin master"
fi

echo ""
echo "================================================================"
echo "  AFTER PUSHING:"
echo "================================================================"
echo "1. Netlify will auto-deploy from GitHub"
echo "2. Verify environment variables are set on Netlify"
echo "3. White screen will be FIXED after deploy completes"
echo ""

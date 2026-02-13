#!/bin/bash
# ON1ON.Live - Force Push to GitHub - February 12, 2026
# Production-ready build with all optimizations

set -e

echo "================================================================"
echo "  ON1ON.Live - Force Push to GitHub"
echo "================================================================"
echo ""
echo "Repository: https://github.com/KaiStats/ON1ON"
echo "Branch: main"
echo "Date: February 12, 2026"
echo ""
echo "================================================================"
echo ""

# Check if we're in a git repository
if [ ! -d .git ]; then
    echo "Error: Not a git repository!"
    echo "Run this script from the project root directory."
    exit 1
fi

# Check if remote exists
if ! git remote get-url origin &> /dev/null; then
    echo "Remote 'origin' not found. Adding it now..."
    git remote add origin https://github.com/KaiStats/ON1ON.git
    echo "Remote added!"
fi

echo "GitHub Authentication Required"
echo ""
echo "Get your token here: https://github.com/settings/tokens"
echo "Required scopes: repo (Full control of private repositories)"
echo ""
read -sp "Enter your GitHub Personal Access Token: " TOKEN
echo ""
echo ""

if [ -z "$TOKEN" ]; then
    echo "No token provided. Exiting."
    exit 1
fi

echo "Starting force push to GitHub..."
echo ""

# Force push using token
git push "https://${TOKEN}@github.com/KaiStats/ON1ON.git" --force main

if [ $? -eq 0 ]; then
    echo ""
    echo "================================================================"
    echo "  SUCCESS! Code pushed to GitHub!"
    echo "================================================================"
    echo ""
    echo "Repository: https://github.com/KaiStats/ON1ON"
    echo "Status: Production build deployed"
    echo "Date: February 12, 2026"
    echo ""
    echo "================================================================"
    echo ""
    echo "NEXT STEPS:"
    echo "   1. View repository: https://github.com/KaiStats/ON1ON"
    echo "   2. Deploy to Netlify from GitHub"
    echo "   3. Verify environment variables in Netlify"
    echo "   4. Test live deployment at on1on.live"
    echo ""
else
    echo ""
    echo "================================================================"
    echo "  PUSH FAILED"
    echo "================================================================"
    echo ""
    echo "Common issues:"
    echo "  - Invalid or expired token"
    echo "  - Token doesn't have 'repo' scope"
    echo "  - Network connectivity issues"
    echo ""
    echo "Get a new token: https://github.com/settings/tokens"
    echo ""
    exit 1
fi

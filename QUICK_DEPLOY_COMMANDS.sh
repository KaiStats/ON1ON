#!/bin/bash
# ON1ON - Quick Deploy Script for MacBook
# Run this after extracting the tarball

set -e  # Exit on error

echo "🚀 ON1ON Quick Deploy Script"
echo "=============================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}Error: package.json not found. Are you in the project directory?${NC}"
    exit 1
fi

echo -e "${BLUE}Step 1: Verifying SSH connection to GitHub...${NC}"
if ssh -T git@github.com 2>&1 | grep -q "successfully authenticated"; then
    echo -e "${GREEN}✓ SSH connection verified${NC}"
else
    echo -e "${RED}✗ SSH authentication failed${NC}"
    echo "Please set up your SSH key first. See DEPLOY_FROM_MACBOOK_COMPLETE_GUIDE.md"
    exit 1
fi

echo ""
echo -e "${BLUE}Step 2: Configuring git...${NC}"
git config user.email "kai@on1on.live"
git config user.name "KaiStats"
echo -e "${GREEN}✓ Git configured${NC}"

echo ""
echo -e "${BLUE}Step 3: Initializing git repository...${NC}"
if [ -d ".git" ]; then
    echo "Git repository already exists. Removing..."
    rm -rf .git
fi
git init
echo -e "${GREEN}✓ Git initialized${NC}"

echo ""
echo -e "${BLUE}Step 4: Adding all files...${NC}"
git add .
echo -e "${GREEN}✓ Files staged${NC}"

echo ""
echo -e "${BLUE}Step 5: Creating initial commit...${NC}"
git commit -m "Initial commit: ON1ON production-ready application"
echo -e "${GREEN}✓ Commit created${NC}"

echo ""
echo -e "${BLUE}Step 6: Renaming branch to main...${NC}"
git branch -M main
echo -e "${GREEN}✓ Branch renamed${NC}"

echo ""
echo -e "${BLUE}Step 7: Adding GitHub remote...${NC}"
if git remote | grep -q "origin"; then
    echo "Removing existing origin..."
    git remote remove origin
fi
git remote add origin git@github.com:KaiStats/ON1ON.git
echo -e "${GREEN}✓ Remote added${NC}"

echo ""
echo -e "${BLUE}Step 8: Pushing to GitHub...${NC}"
echo "This may take a moment (964 files to push)..."
if git push -u origin main; then
    echo -e "${GREEN}✓ Successfully pushed to GitHub!${NC}"
else
    echo -e "${RED}✗ Push failed${NC}"
    echo "If the repository already exists and you want to overwrite it, run:"
    echo "git push -u origin main --force"
    exit 1
fi

echo ""
echo -e "${GREEN}=============================="
echo "🎉 Deployment Complete!"
echo "==============================${NC}"
echo ""
echo "Next steps:"
echo "1. Visit: https://github.com/KaiStats/ON1ON"
echo "2. Deploy to Netlify:"
echo "   - Go to https://app.netlify.com"
echo "   - Import from GitHub: KaiStats/ON1ON"
echo "   - Build command: npm run build"
echo "   - Publish directory: dist"
echo "3. Add environment variables in Netlify"
echo ""
echo "For detailed instructions, see:"
echo "DEPLOY_FROM_MACBOOK_COMPLETE_GUIDE.md"
echo ""

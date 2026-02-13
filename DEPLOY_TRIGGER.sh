#!/bin/bash

###############################################################################
# FORCE DEPLOY TO NETLIFY - Strategic Update
###############################################################################

echo ""
echo "🚀 ON1ON.Live Strategic Update Deployment"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}Changes Ready:${NC}"
echo "  ✅ ConfidenceSection replaces $5K guarantee"
echo "  ✅ Pricing transparency enhanced"
echo "  ✅ Risk mitigation implemented"
echo "  ✅ Production build successful"
echo ""

# Check if Netlify CLI is installed
if command -v netlify &> /dev/null; then
    echo -e "${GREEN}✅ Netlify CLI detected${NC}"
    echo ""
    echo "Deploying to production..."
    echo ""

    # Deploy to Netlify
    netlify deploy --prod --dir=dist --site=mellifluous-marigold-75814f

    if [ $? -eq 0 ]; then
        echo ""
        echo -e "${GREEN}✅ DEPLOYMENT SUCCESSFUL!${NC}"
        echo ""
        echo "🌐 Live Sites:"
        echo "   - https://on1on.live"
        echo "   - https://www.on1on.live"
        echo "   - https://mellifluous-marigold-75814f.netlify.app"
        echo ""
        echo "📊 Verify Changes:"
        echo "   - Look for 'Try ON1ON With Confidence' section"
        echo "   - No more '$5,000 guarantee' section"
        echo "   - Clear $297, $597, $997 pricing"
        echo ""
    else
        echo ""
        echo -e "${RED}❌ Deployment failed${NC}"
        echo "Try manual deployment options below"
    fi
else
    echo -e "${YELLOW}⚠️  Netlify CLI not installed${NC}"
    echo ""
    echo "OPTION 1: Install Netlify CLI and deploy (5 minutes)"
    echo "----------------------------------------"
    echo "npm install -g netlify-cli"
    echo "netlify login"
    echo "netlify deploy --prod --dir=dist"
    echo ""
    echo "OPTION 2: Deploy via Dashboard (2 minutes)"
    echo "----------------------------------------"
    echo "1. Go to: https://app.netlify.com/sites/mellifluous-marigold-75814f/deploys"
    echo "2. Click: 'Trigger deploy' → 'Clear cache and deploy site'"
    echo "3. Wait 2-3 minutes"
    echo "4. Visit: https://on1on.live"
    echo ""
    echo "OPTION 3: Drag & Drop (3 minutes)"
    echo "----------------------------------------"
    echo "1. Go to: https://app.netlify.com/drop"
    echo "2. Drag the 'dist' folder from this project"
    echo "3. Done!"
    echo ""
fi

echo ""
echo -e "${BLUE}GitHub Repository:${NC}"
echo "  https://github.com/KaiStats/ON1ON"
echo ""
echo "To push to GitHub:"
echo "  git push -u origin main --force"
echo ""
echo -e "${BLUE}Documentation Created:${NC}"
echo "  📄 FORCE_DEPLOY_NOW.md - Complete deployment guide"
echo "  📄 STRATEGIC_PRICING_UPDATE.md - Strategic overview"
echo "  📄 BEFORE_AFTER_STRATEGY.md - Detailed comparison"
echo ""

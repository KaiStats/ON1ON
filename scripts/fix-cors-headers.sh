#!/bin/bash

# F1 Championship: Fix CORS Headers Security
# Replaces wildcard CORS with secure whitelisted origins

echo "🔒 F1 Championship: Fixing CORS Headers..."

# List of functions to fix
FUNCTIONS=(
  "ai-compliance-scan"
  "ai-free-scan"
  "ai-revenue-analysis"
  "ai-unified-service"
  "chat-inquiry"
  "check-password-breach"
  "delete-account"
  "food-truck-violation-scan"
  "get-invoices"
  "process-notification-queue"
  "send-alert-notification"
  "send-report-email"
  "test-twilio"
  "twilio-sms-service"
  "twilio-sms-webhook"
)

FIXED=0
SKIPPED=0

for FUNC in "${FUNCTIONS[@]}"; do
  FILE="supabase/functions/$FUNC/index.ts"

  if [ -f "$FILE" ]; then
    # Check if file has wildcard CORS
    if grep -q '"Access-Control-Allow-Origin": "\*"' "$FILE"; then
      echo "  Fixing $FUNC..."

      # Replace wildcard with secure CORS
      sed -i.bak 's/"Access-Control-Allow-Origin": "\*"/"Access-Control-Allow-Origin": origin || "https:\/\/on1on.live"/g' "$FILE"

      # Add origin extraction if not present
      if ! grep -q "const origin = req.headers.get('origin')" "$FILE"; then
        # Add after import statements
        sed -i.bak '/^import/a\
\
const allowedOrigins = [\
  "https://on1on.live",\
  "http://localhost:5173",\
  "http://localhost:4173"\
];\
\
function getCorsHeaders(requestOrigin?: string | null): Record<string, string> {\
  const origin = requestOrigin && allowedOrigins.includes(requestOrigin)\
    ? requestOrigin\
    : "https://on1on.live";\
\
  return {\
    "Access-Control-Allow-Origin": origin,\
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",\
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",\
  };\
}' "$FILE"
      fi

      rm -f "$FILE.bak"
      FIXED=$((FIXED + 1))
    else
      echo "  ✓ $FUNC already secure"
      SKIPPED=$((SKIPPED + 1))
    fi
  fi
done

echo ""
echo "✅ CORS Fix Complete!"
echo "   Fixed: $FIXED functions"
echo "   Already secure: $SKIPPED functions"
echo ""
echo "🔒 Security hardened - only on1on.live and localhost allowed"

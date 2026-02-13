# Environment Variable Validation Implementation

## Overview
A comprehensive environment variable validation system has been added to ensure all edge function calls have proper Supabase credentials configured before attempting requests.

## What Was Added

### 1. **Core Utility: `src/lib/envValidation.ts`**
New utility file with three key functions:

#### `validateSupabaseEnv(): EnvCheckResult`
- Non-throwing validation function
- Returns detailed status object:
  - `isValid`: boolean
  - `supabaseUrl`: string or null
  - `anonKey`: string or null
  - `errors`: array of specific validation errors
- Logs diagnostics in dev mode
- Validates:
  - URL format (must start with https://)
  - No trailing slashes
  - Key format (JWT starting with eyJ)
  - Key length (100+ characters)

#### `requireSupabaseEnv(): { supabaseUrl, anonKey }`
- Throwing validation function for critical operations
- Throws descriptive error if validation fails
- Returns validated credentials
- Use this when you MUST have credentials

#### `getEnvErrorMessage(result): string`
- Converts validation result to user-friendly error message
- Specific to what failed

### 2. **Updated Components**

All places calling edge functions now use the new validation:

- **`src/pages/FreeScan.tsx`**
  - Uses `requireSupabaseEnv()`
  - Enhanced dev mode config status panel
  - Shows specific validation errors

- **`src/components/DemoInquiryForm.tsx`**
  - Uses `requireSupabaseEnv()`
  - Better error messages

- **`src/pages/FreeVegasReport.tsx`**
  - Uses `requireSupabaseEnv()`
  - Catches configuration errors early

- **`src/components/LiveChat.tsx`**
  - Uses `requireSupabaseEnv()`
  - Removed manual validation check

- **`src/lib/stripe.ts`**
  - Uses `validateSupabaseEnv()`
  - Throws PaymentError with details

## Benefits

1. **Consistent Checking**: All edge function calls use same validation logic
2. **Early Detection**: Errors caught before network requests
3. **Better Debugging**: Specific error messages for each validation failure
4. **Development Feedback**: Config status panel shows exactly what's wrong
5. **User Experience**: Clear error messages instead of cryptic network errors
6. **Code Reusability**: Single utility replaces duplicate env var checks

## Usage Pattern

### For Required Operations
```typescript
import { requireSupabaseEnv } from '../lib/envValidation';

const { supabaseUrl, anonKey } = requireSupabaseEnv();
// Now you're guaranteed valid credentials, or an error was thrown
```

### For Optional/Graceful Failures
```typescript
import { validateSupabaseEnv } from '../lib/envValidation';

const envStatus = validateSupabaseEnv();
if (!envStatus.isValid) {
  console.error('Issues:', envStatus.errors);
  // Handle gracefully
}
```

### In UI (Dev Mode)
```typescript
{import.meta.env.MODE === 'development' && (() => {
  const envStatus = validateSupabaseEnv();
  return (
    <div className={envStatus.isValid ? 'bg-green-50' : 'bg-red-50'}>
      {/* Display config status */}
    </div>
  );
})()}
```

## What Gets Validated

1. **Supabase URL**
   - Must be present
   - Must start with `https://`
   - Must not have trailing slash
   - Example: `https://qtvidboiibsercysvdhq.supabase.co`

2. **Anon Key**
   - Must be present
   - Must be a JWT (starts with `eyJ`)
   - Must be 100+ characters long

## Error Messages

Users will see specific messages:
- "Supabase URL is not set"
- "VITE_SUPABASE_URL must start with https://"
- "VITE_SUPABASE_ANON_KEY is not set"
- "VITE_SUPABASE_ANON_KEY appears to be invalid"

Instead of generic: "Failed to send a request to the Edge Function"

## Development Mode Benefits

When in development mode (`npm run dev`):
- Console logs show validation status
- Config panel displays:
  - Overall validity status
  - Individual URL and key status
  - Specific validation errors
  - Green checkmarks for valid config
  - Red X marks for missing/invalid config

## Testing

Visit development pages that use edge functions:
- `/free-scan` - Free revenue scan
- `/free-vegas-report` - Vegas report request
- Check console for: `🔍 Environment Validation: ...`
- Check UI for config status panel (dev mode only)

## Future Improvements

Could extend validation to:
- Test CORS preflight automatically
- Validate other env vars (Stripe, OpenAI, etc.)
- Create central env validation dashboard
- Log validation telemetry

## Migration Notes

All existing env var checks have been replaced with this utility.
No breaking changes - just better error handling and consistency.

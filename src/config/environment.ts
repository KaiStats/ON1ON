/**
 * Environment Configuration & Validation
 *
 * Validates all required environment variables at startup
 * Provides typed access to environment configuration
 * Ensures production safety
 *
 * NOTE: AI API keys (OpenAI, Anthropic, Tavily) are NOT included here
 * as they are only used server-side in Edge Functions for security.
 */

interface EnvironmentConfig {
  // Supabase
  supabaseUrl: string;
  supabaseAnonKey: string;

  // Stripe
  stripePublishableKey: string;

  // Application
  nodeEnv: string;
  isDevelopment: boolean;
  isProduction: boolean;
}

class EnvironmentValidator {
  private errors: string[] = [];

  /**
   * Validates a required environment variable
   */
  private validateRequired(key: string, value: string | undefined, displayName: string): string {
    if (!value || value.trim() === '') {
      this.errors.push(`Missing required environment variable: ${displayName} (${key})`);
      return '';
    }

    // Check for placeholder values
    const placeholders = ['your_', 'placeholder', 'test_', 'xxx', 'yyy', 'zzz'];
    if (placeholders.some(p => value.toLowerCase().includes(p))) {
      this.errors.push(`Invalid placeholder value for: ${displayName} (${key})`);
    }

    return value;
  }

  /**
   * Validates an optional environment variable
   */
  private validateOptional(_key: string, value: string | undefined): string {
    return value || '';
  }

  /**
   * Validates URL format
   */
  private validateUrl(url: string, displayName: string): string {
    if (!url) return '';

    try {
      new URL(url);
    } catch {
      this.errors.push(`Invalid URL format for: ${displayName}`);
    }

    return url;
  }

  /**
   * Validates API key format (basic check)
   */
  private validateApiKey(key: string, displayName: string, prefix?: string, required: boolean = false): string {
    // If key is empty and not required, skip validation
    if (!key || key.trim() === '') {
      if (required) {
        this.errors.push(`Missing required API key: ${displayName}`);
      }
      return '';
    }

    if (prefix && !key.startsWith(prefix)) {
      this.errors.push(`Invalid API key format for: ${displayName} (should start with ${prefix})`);
    }

    if (key.length < 20) {
      this.errors.push(`API key too short for: ${displayName}`);
    }

    return key;
  }

  /**
   * Validates all environment variables
   */
  public validate(): EnvironmentConfig | null {
    this.errors = [];

    const nodeEnv = import.meta.env.MODE || 'development';
    const isProduction = nodeEnv === 'production';
    const isDevelopment = nodeEnv === 'development';

    // Supabase (required)
    const supabaseUrl = this.validateUrl(
      this.validateRequired(
        'VITE_SUPABASE_URL',
        import.meta.env.VITE_SUPABASE_URL,
        'Supabase URL'
      ),
      'Supabase URL'
    );

    const supabaseAnonKey = this.validateApiKey(
      this.validateRequired(
        'VITE_SUPABASE_ANON_KEY',
        import.meta.env.VITE_SUPABASE_ANON_KEY,
        'Supabase Anon Key'
      ),
      'Supabase Anon Key',
      'eyJ',
      true
    );

    // Stripe (required for production)
    const stripePublishableKey = isProduction
      ? this.validateApiKey(
          this.validateRequired(
            'VITE_STRIPE_PUBLISHABLE_KEY',
            import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY,
            'Stripe Publishable Key'
          ),
          'Stripe Publishable Key',
          'pk_'
        )
      : this.validateOptional('VITE_STRIPE_PUBLISHABLE_KEY', import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

    // Check for critical errors
    if (this.errors.length > 0) {
      console.error('🚨 Environment Validation Failed:');
      this.errors.forEach(error => console.error(`  - ${error}`));

      if (isProduction) {
        // In production, we fail hard
        return null;
      } else {
        // In development, we warn but allow
        console.warn('⚠️  Continuing in development mode with missing variables');
      }
    }

    return {
      supabaseUrl,
      supabaseAnonKey,
      stripePublishableKey,
      nodeEnv,
      isDevelopment,
      isProduction,
    };
  }

  /**
   * Gets validation errors
   */
  public getErrors(): string[] {
    return this.errors;
  }
}

// Validate environment on module load
const validator = new EnvironmentValidator();
const config = validator.validate();

// Don't throw error - let main.tsx handle it with proper UI
if (!config && import.meta.env.MODE === 'production') {
  console.error('Environment validation failed. Application may not function correctly.');
}

// Export validated configuration
export const env: EnvironmentConfig = config || {
  supabaseUrl: '',
  supabaseAnonKey: '',
  stripePublishableKey: '',
  nodeEnv: 'development',
  isDevelopment: true,
  isProduction: false,
};

// Export validation results
export const envValidation = {
  isValid: config !== null,
  errors: validator.getErrors(),
};

// Helper to check if a feature is available
export const features = {
  hasStripe: !!env.stripePublishableKey,
};

// Log feature availability in development
if (env.isDevelopment) {
  console.log('🔧 Feature Availability:', features);
}

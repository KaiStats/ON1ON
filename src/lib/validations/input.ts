export const FIELD_LIMITS = {
  truckName: 100,
  businessName: 100,
  menuItemName: 100,
  menuItemDescription: 500,
  notes: 2000,
  address: 200,
  city: 100,
  state: 50,
  zip: 10,
  phone: 20,
  email: 254,
  fullName: 100,
} as const;

export interface ValidationResult {
  valid: boolean;
  error?: string;
  value?: any;
}

export function validateMenuPrice(price: string | number): ValidationResult {
  const cleanPrice = String(price).replace(/[$,]/g, '');

  const numPrice = parseFloat(cleanPrice);
  if (isNaN(numPrice)) {
    return { valid: false, error: 'Please enter a valid number' };
  }

  if (numPrice < 0.01) {
    return { valid: false, error: 'Price must be at least $0.01' };
  }
  if (numPrice > 500) {
    return { valid: false, error: 'Price seems unusually high. Maximum $500.' };
  }

  return { valid: true, value: numPrice };
}

export function validateTextField(
  value: string,
  fieldName: keyof typeof FIELD_LIMITS,
  required = true
): ValidationResult {
  const trimmed = value.trim();

  if (required && !trimmed) {
    return { valid: false, error: 'This field is required' };
  }

  const limit = FIELD_LIMITS[fieldName];
  if (trimmed.length > limit) {
    return {
      valid: false,
      error: `Maximum ${limit} characters allowed (current: ${trimmed.length})`,
    };
  }

  return { valid: true, value: trimmed };
}

export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim();

  if (!trimmed) {
    return { valid: false, error: 'Email is required' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return { valid: false, error: 'Please enter a valid email address' };
  }

  if (trimmed.length > FIELD_LIMITS.email) {
    return { valid: false, error: 'Email is too long' };
  }

  return { valid: true, value: trimmed.toLowerCase() };
}

export function validatePhone(phone: string): ValidationResult {
  const trimmed = phone.trim();

  if (!trimmed) {
    return { valid: false, error: 'Phone number is required' };
  }

  const cleaned = trimmed.replace(/\D/g, '');

  if (cleaned.length < 10) {
    return { valid: false, error: 'Phone number must be at least 10 digits' };
  }

  if (cleaned.length > 15) {
    return { valid: false, error: 'Phone number is too long' };
  }

  return { valid: true, value: cleaned };
}

export function truncateWithEllipsis(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>\"']/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

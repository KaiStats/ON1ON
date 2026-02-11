export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePhone = (phone: string): boolean => {
  const digitsOnly = phone.replace(/\D/g, '');
  return digitsOnly.length === 10 || digitsOnly.length === 0;
};

export const validatePrice = (price: number | string): boolean => {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  return !isNaN(numPrice) && numPrice >= 0;
};

export const validateRequired = (value: string | number | null | undefined): boolean => {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
};

export const validateMinLength = (value: string, minLength: number): boolean => {
  return value.trim().length >= minLength;
};

export const validateMaxLength = (value: string, maxLength: number): boolean => {
  return value.trim().length <= maxLength;
};

export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export const validateProfileForm = (data: {
  truckName: string;
  phoneNumber: string;
}): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!validateRequired(data.truckName)) {
    errors.truckName = 'Truck name is required';
  } else if (!validateMinLength(data.truckName, 2)) {
    errors.truckName = 'Truck name must be at least 2 characters';
  } else if (!validateMaxLength(data.truckName, 50)) {
    errors.truckName = 'Truck name must be less than 50 characters';
  }

  if (data.phoneNumber && !validatePhone(data.phoneNumber)) {
    errors.phoneNumber = 'Please enter a valid phone number';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateExperimentForm = (data: {
  item_name: string;
  old_price: string | number;
  new_price: string | number;
  start_date: string;
}): ValidationResult => {
  const errors: Record<string, string> = {};

  if (!validateRequired(data.item_name)) {
    errors.item_name = 'Item name is required';
  } else if (!validateMinLength(data.item_name, 2)) {
    errors.item_name = 'Item name must be at least 2 characters';
  } else if (!validateMaxLength(data.item_name, 100)) {
    errors.item_name = 'Item name must be less than 100 characters';
  }

  if (!validateRequired(data.old_price)) {
    errors.old_price = 'Old price is required';
  } else if (!validatePrice(data.old_price)) {
    errors.old_price = 'Please enter a valid price';
  } else {
    const oldPrice = typeof data.old_price === 'string' ? parseFloat(data.old_price) : data.old_price;
    if (oldPrice <= 0) {
      errors.old_price = 'Price must be greater than 0';
    }
  }

  if (!validateRequired(data.new_price)) {
    errors.new_price = 'New price is required';
  } else if (!validatePrice(data.new_price)) {
    errors.new_price = 'Please enter a valid price';
  } else {
    const newPrice = typeof data.new_price === 'string' ? parseFloat(data.new_price) : data.new_price;
    const oldPrice = typeof data.old_price === 'string' ? parseFloat(data.old_price) : data.old_price;
    if (newPrice <= 0) {
      errors.new_price = 'Price must be greater than 0';
    } else if (newPrice === oldPrice) {
      errors.new_price = 'New price must be different from old price';
    }
  }

  if (!validateRequired(data.start_date)) {
    errors.start_date = 'Start date is required';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/<[^>]*>/g, '');
};

export const formatPhoneNumber = (value: string): string => {
  const numbers = value.replace(/\D/g, '');
  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 6) return `(${numbers.slice(0, 3)}) ${numbers.slice(3)}`;
  return `(${numbers.slice(0, 3)}) ${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

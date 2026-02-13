/**
 * Password Strength Utility
 *
 * Evaluates password strength and provides user-friendly feedback
 */

export interface PasswordStrength {
  score: number; // 0-4
  label: 'Weak' | 'Fair' | 'Good' | 'Strong' | 'Very Strong';
  color: string;
  feedback: string[];
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  let score = 0;
  const feedback: string[] = [];

  if (!password) {
    return {
      score: 0,
      label: 'Weak',
      color: '#EF4444',
      feedback: ['Password is required']
    };
  }

  // Length check
  if (password.length >= 8) {
    score++;
  } else {
    feedback.push('Use at least 8 characters');
  }

  if (password.length >= 12) {
    score++;
  }

  // Complexity checks
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) {
    score++;
  } else {
    feedback.push('Mix uppercase and lowercase');
  }

  if (/\d/.test(password)) {
    score++;
  } else {
    feedback.push('Include at least one number');
  }

  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    score++;
  } else {
    feedback.push('Add a special character (!@#$...)');
  }

  // Bonus points for extra length
  if (password.length >= 16) {
    score = Math.min(5, score + 1);
  }

  // Penalize common patterns
  const commonPatterns = ['password', '12345', 'qwerty', 'abc123'];
  if (commonPatterns.some(pattern => password.toLowerCase().includes(pattern))) {
    score = Math.max(0, score - 2);
    feedback.unshift('Avoid common passwords');
  }

  // Normalize score to 0-4
  score = Math.min(4, Math.max(0, score - 1));

  let label: PasswordStrength['label'];
  let color: string;

  switch (score) {
    case 0:
      label = 'Weak';
      color = '#EF4444';
      break;
    case 1:
      label = 'Fair';
      color = '#F59E0B';
      break;
    case 2:
      label = 'Good';
      color = '#EAB308';
      break;
    case 3:
      label = 'Strong';
      color = '#10B981';
      break;
    case 4:
      label = 'Very Strong';
      color = '#00FF88';
      break;
    default:
      label = 'Weak';
      color = '#EF4444';
  }

  return {
    score,
    label,
    color,
    feedback: feedback.length > 0 ? feedback : ['Great password!']
  };
}

import { evaluatePasswordStrength } from '../lib/passwordStrength';
import { CheckCircle, XCircle } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
  showFeedback?: boolean;
}

export default function PasswordStrengthMeter({ password, showFeedback = true }: PasswordStrengthMeterProps) {
  const strength = evaluatePasswordStrength(password);

  if (!password) {
    return null;
  }

  return (
    <div className="space-y-2">
      {/* Strength Bar */}
      <div className="flex gap-1">
        {[0, 1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className="h-1 flex-1 rounded-full transition-all duration-300"
            style={{
              backgroundColor: level <= strength.score ? strength.color : '#1F2937'
            }}
          />
        ))}
      </div>

      {/* Strength Label */}
      <div className="flex items-center justify-between">
        <span className="text-sm" style={{ color: strength.color }}>
          {strength.label}
        </span>
        {strength.score >= 3 && (
          <CheckCircle size={16} style={{ color: strength.color }} />
        )}
      </div>

      {/* Feedback */}
      {showFeedback && strength.feedback.length > 0 && (
        <div className="space-y-1">
          {strength.feedback.map((tip, index) => (
            <div key={index} className="flex items-start gap-2 text-xs text-gray-400">
              {strength.score >= 3 ? (
                <CheckCircle size={12} className="text-[#00FF88] mt-0.5 flex-shrink-0" />
              ) : (
                <XCircle size={12} className="text-gray-500 mt-0.5 flex-shrink-0" />
              )}
              <span>{tip}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

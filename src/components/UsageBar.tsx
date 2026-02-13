interface UsageBarProps {
  label: string;
  used: number;
  limit: number | null;
  color?: 'green' | 'blue' | 'red' | 'yellow';
}

export default function UsageBar({ label, used, limit, color = 'green' }: UsageBarProps) {
  const percentage = limit === null ? 0 : Math.min((used / limit) * 100, 100);

  const getColorClasses = () => {
    switch (color) {
      case 'green':
        return 'from-[#00FF88] to-[#00D9FF]';
      case 'blue':
        return 'from-[#00D9FF] to-[#00FF88]';
      case 'red':
        return 'from-[#FF006E] to-[#FF6B35]';
      case 'yellow':
        return 'from-[#FFD60A] to-[#FF6B35]';
      default:
        return 'from-[#00FF88] to-[#00D9FF]';
    }
  };

  const getWarningColor = () => {
    if (limit === null) return '';
    if (percentage >= 90) return 'text-[#FF006E]';
    if (percentage >= 75) return 'text-[#FFD60A]';
    return 'text-white';
  };

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-300 font-semibold">{label}</span>
        <span className={`font-bold ${getWarningColor()}`}>
          {used} / {limit === null ? '∞' : limit}
        </span>
      </div>

      <div className="w-full bg-[#0a0a0a] rounded-full h-3 overflow-hidden border border-[#00D9FF]/20">
        <div
          className={`h-full bg-gradient-to-r ${getColorClasses()} transition-all duration-500 ease-out`}
          style={{ width: `${limit === null ? 0 : percentage}%` }}
        />
      </div>

      {limit !== null && percentage >= 90 && (
        <p className="text-[#FF006E] text-xs mt-1">
          Approaching limit! {limit - used} remaining
        </p>
      )}
    </div>
  );
}

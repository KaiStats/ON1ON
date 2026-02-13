type HapticType = 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error';

export function triggerHaptic(type: HapticType = 'light'): void {
  if (!('vibrate' in navigator)) {
    return;
  }

  const patterns: Record<HapticType, number | number[]> = {
    light: 10,
    medium: 20,
    heavy: 30,
    success: [10, 50, 10],
    warning: [20, 100, 20],
    error: [30, 100, 30, 100, 30]
  };

  try {
    navigator.vibrate(patterns[type]);
  } catch (error) {
    console.debug('Haptic feedback not supported', error);
  }
}

export function canVibrate(): boolean {
  return 'vibrate' in navigator;
}

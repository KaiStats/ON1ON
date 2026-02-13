export function setupKeyboardNavigation() {
  let lastMouseEvent = 0;

  document.addEventListener('mousedown', () => {
    lastMouseEvent = Date.now();
  });

  document.addEventListener('keydown', (_e) => {
    if (Date.now() - lastMouseEvent > 100) {
      document.body.classList.add('keyboard-nav');
    }
  });

  document.addEventListener('mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });
}

export function trapFocus(element: HTMLElement) {
  const focusableElements = element.querySelectorAll<HTMLElement>(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key !== 'Tab') return;

    if (e.shiftKey) {
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      }
    } else {
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    }
  }

  element.addEventListener('keydown', handleKeyDown);

  if (firstFocusable) {
    firstFocusable.focus();
  }

  return () => {
    element.removeEventListener('keydown', handleKeyDown);
  };
}

export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite') {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;

  document.body.appendChild(announcement);

  setTimeout(() => {
    document.body.removeChild(announcement);
  }, 1000);
}

export function getAccessibleLabel(element: HTMLElement): string {
  return (
    element.getAttribute('aria-label') ||
    element.getAttribute('aria-labelledby') ||
    element.getAttribute('title') ||
    element.textContent ||
    ''
  );
}

export function ensureFocusVisible() {
  const style = document.createElement('style');
  style.textContent = `
    .keyboard-nav *:focus {
      outline: 2px solid #10b981 !important;
      outline-offset: 2px !important;
    }

    .keyboard-nav *:focus:not(:focus-visible) {
      outline: none !important;
    }

    *:focus-visible {
      outline: 2px solid #10b981;
      outline-offset: 2px;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border-width: 0;
    }

    [data-high-contrast="true"] {
      --tw-ring-color: #000;
      --tw-border-opacity: 1;
    }

    [data-high-contrast="true"] button,
    [data-high-contrast="true"] a,
    [data-high-contrast="true"] input,
    [data-high-contrast="true"] select,
    [data-high-contrast="true"] textarea {
      border: 2px solid currentColor !important;
    }
  `;
  document.head.appendChild(style);
}

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  description: string;
  action: () => void;
}

export class KeyboardShortcutManager {
  private shortcuts: Map<string, KeyboardShortcut> = new Map();

  register(shortcut: KeyboardShortcut) {
    const key = this.getShortcutKey(shortcut);
    this.shortcuts.set(key, shortcut);
  }

  unregister(key: string, modifiers?: { ctrl?: boolean; shift?: boolean; alt?: boolean }) {
    const shortcutKey = this.getShortcutKey({ key, ...modifiers } as KeyboardShortcut);
    this.shortcuts.delete(shortcutKey);
  }

  private getShortcutKey(shortcut: Partial<KeyboardShortcut>): string {
    return [
      shortcut.ctrl ? 'ctrl' : '',
      shortcut.shift ? 'shift' : '',
      shortcut.alt ? 'alt' : '',
      shortcut.key?.toLowerCase()
    ]
      .filter(Boolean)
      .join('+');
  }

  handleKeyDown = (e: KeyboardEvent) => {
    const key = this.getShortcutKey({
      key: e.key,
      ctrl: e.ctrlKey || e.metaKey,
      shift: e.shiftKey,
      alt: e.altKey
    });

    const shortcut = this.shortcuts.get(key);
    if (shortcut) {
      e.preventDefault();
      shortcut.action();
    }
  };

  start() {
    document.addEventListener('keydown', this.handleKeyDown);
  }

  stop() {
    document.removeEventListener('keydown', this.handleKeyDown);
  }

  getAll(): KeyboardShortcut[] {
    return Array.from(this.shortcuts.values());
  }
}

export function getContrastRatio(color1: string, color2: string): number {
  const getLuminance = (hex: string): number => {
    const rgb = parseInt(hex.slice(1), 16);
    const r = ((rgb >> 16) & 0xff) / 255;
    const g = ((rgb >> 8) & 0xff) / 255;
    const b = (rgb & 0xff) / 255;

    const [rs, gs, bs] = [r, g, b].map((c) =>
      c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
    );

    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
  };

  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);

  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);

  return (lighter + 0.05) / (darker + 0.05);
}

export function meetsWCAGAA(ratio: number): boolean {
  return ratio >= 4.5;
}

export function meetsWCAGAAA(ratio: number): boolean {
  return ratio >= 7;
}
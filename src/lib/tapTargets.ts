const MIN_TAP_TARGET_SIZE = 44;
const MIN_SPACING = 8;

interface TapTargetValidation {
  element: HTMLElement;
  width: number;
  height: number;
  isValid: boolean;
  issues: string[];
}

export function validateTapTarget(element: HTMLElement): TapTargetValidation {
  const rect = element.getBoundingClientRect();
  const computedStyle = window.getComputedStyle(element);

  const paddingTop = parseFloat(computedStyle.paddingTop);
  const paddingBottom = parseFloat(computedStyle.paddingBottom);
  const paddingLeft = parseFloat(computedStyle.paddingLeft);
  const paddingRight = parseFloat(computedStyle.paddingRight);

  const totalWidth = rect.width;
  const totalHeight = rect.height;

  const issues: string[] = [];

  if (totalWidth < MIN_TAP_TARGET_SIZE) {
    issues.push(`Width ${totalWidth.toFixed(0)}px is below minimum ${MIN_TAP_TARGET_SIZE}px`);
  }

  if (totalHeight < MIN_TAP_TARGET_SIZE) {
    issues.push(`Height ${totalHeight.toFixed(0)}px is below minimum ${MIN_TAP_TARGET_SIZE}px`);
  }

  const siblings = Array.from(element.parentElement?.children || [])
    .filter(el => el !== element) as HTMLElement[];

  for (const sibling of siblings) {
    const siblingRect = sibling.getBoundingClientRect();
    const horizontalDistance = Math.min(
      Math.abs(rect.right - siblingRect.left),
      Math.abs(siblingRect.right - rect.left)
    );
    const verticalDistance = Math.min(
      Math.abs(rect.bottom - siblingRect.top),
      Math.abs(siblingRect.bottom - rect.top)
    );

    if (horizontalDistance > 0 && horizontalDistance < MIN_SPACING) {
      issues.push(`Horizontal spacing ${horizontalDistance.toFixed(0)}px below minimum ${MIN_SPACING}px`);
    }

    if (verticalDistance > 0 && verticalDistance < MIN_SPACING) {
      issues.push(`Vertical spacing ${verticalDistance.toFixed(0)}px below minimum ${MIN_SPACING}px`);
    }
  }

  return {
    element,
    width: totalWidth,
    height: totalHeight,
    isValid: issues.length === 0,
    issues
  };
}

export function validateAllTapTargets(
  container: HTMLElement = document.body
): TapTargetValidation[] {
  const interactiveSelectors = [
    'button',
    'a',
    'input[type="button"]',
    'input[type="submit"]',
    'input[type="reset"]',
    '[role="button"]',
    '[onclick]',
    '[tabindex]:not([tabindex="-1"])'
  ];

  const elements = container.querySelectorAll<HTMLElement>(
    interactiveSelectors.join(',')
  );

  return Array.from(elements).map(validateTapTarget);
}

export function getTapTargetReport(container?: HTMLElement): {
  total: number;
  valid: number;
  invalid: number;
  validations: TapTargetValidation[];
  passRate: number;
} {
  const validations = validateAllTapTargets(container);
  const valid = validations.filter(v => v.isValid).length;
  const invalid = validations.length - valid;

  return {
    total: validations.length,
    valid,
    invalid,
    validations,
    passRate: validations.length > 0 ? (valid / validations.length) * 100 : 100
  };
}

export function ensureTapTargetSize(element: HTMLElement): void {
  const rect = element.getBoundingClientRect();

  if (rect.width < MIN_TAP_TARGET_SIZE || rect.height < MIN_TAP_TARGET_SIZE) {
    const paddingNeeded = Math.ceil((MIN_TAP_TARGET_SIZE - Math.min(rect.width, rect.height)) / 2);

    if (rect.width < MIN_TAP_TARGET_SIZE) {
      const currentPadding = parseFloat(window.getComputedStyle(element).paddingLeft) || 0;
      element.style.paddingLeft = `${currentPadding + paddingNeeded}px`;
      element.style.paddingRight = `${currentPadding + paddingNeeded}px`;
    }

    if (rect.height < MIN_TAP_TARGET_SIZE) {
      const currentPadding = parseFloat(window.getComputedStyle(element).paddingTop) || 0;
      element.style.paddingTop = `${currentPadding + paddingNeeded}px`;
      element.style.paddingBottom = `${currentPadding + paddingNeeded}px`;
    }
  }
}

export function ensureMinimumSpacing(container: HTMLElement): void {
  const interactiveElements = container.querySelectorAll<HTMLElement>(
    'button, a, input[type="button"], input[type="submit"], [role="button"]'
  );

  const elements = Array.from(interactiveElements);

  for (let i = 0; i < elements.length; i++) {
    const element = elements[i];
    const rect = element.getBoundingClientRect();

    for (let j = i + 1; j < elements.length; j++) {
      const otherElement = elements[j];
      const otherRect = otherElement.getBoundingClientRect();

      const horizontalOverlap =
        rect.left < otherRect.right && rect.right > otherRect.left;
      const verticalOverlap =
        rect.top < otherRect.bottom && rect.bottom > otherRect.top;

      if (horizontalOverlap) {
        const verticalDistance = Math.min(
          Math.abs(rect.bottom - otherRect.top),
          Math.abs(otherRect.bottom - rect.top)
        );

        if (verticalDistance < MIN_SPACING) {
          const marginNeeded = Math.ceil((MIN_SPACING - verticalDistance) / 2);
          const currentMargin = parseFloat(window.getComputedStyle(element).marginBottom) || 0;
          element.style.marginBottom = `${currentMargin + marginNeeded}px`;
        }
      }

      if (verticalOverlap) {
        const horizontalDistance = Math.min(
          Math.abs(rect.right - otherRect.left),
          Math.abs(otherRect.right - rect.left)
        );

        if (horizontalDistance < MIN_SPACING) {
          const marginNeeded = Math.ceil((MIN_SPACING - horizontalDistance) / 2);
          const currentMargin = parseFloat(window.getComputedStyle(element).marginRight) || 0;
          element.style.marginRight = `${currentMargin + marginNeeded}px`;
        }
      }
    }
  }
}

export const tapTargetUtils = {
  MIN_TAP_TARGET_SIZE,
  MIN_SPACING,
  validateTapTarget,
  validateAllTapTargets,
  getTapTargetReport,
  ensureTapTargetSize,
  ensureMinimumSpacing
};

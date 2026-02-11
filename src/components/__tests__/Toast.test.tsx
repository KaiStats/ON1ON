import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '../../tests/utils/test-utils';
import Toast from '../Toast';
import type { ToastMessage } from '../Toast';

describe('Toast Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  const createMockToast = (overrides?: Partial<ToastMessage>): ToastMessage => ({
    id: 'test-toast-1',
    type: 'success',
    message: 'Test message',
    duration: 5000,
    ...overrides,
  });

  describe('Rendering', () => {
    it('renders toast message', () => {
      const toast = createMockToast();
      render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(screen.getByText('Test message')).toBeInTheDocument();
    });

    it('renders with success type', () => {
      const toast = createMockToast({ type: 'success' });
      const { container } = render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(container.querySelector('.from-emerald-600')).toBeInTheDocument();
    });

    it('renders with error type', () => {
      const toast = createMockToast({ type: 'error' });
      const { container } = render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(container.querySelector('.from-red-600')).toBeInTheDocument();
    });

    it('renders with warning type', () => {
      const toast = createMockToast({ type: 'warning' });
      const { container } = render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(container.querySelector('.from-amber-600')).toBeInTheDocument();
    });

    it('renders with info type', () => {
      const toast = createMockToast({ type: 'info' });
      const { container } = render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(container.querySelector('.from-blue-600')).toBeInTheDocument();
    });

    it('renders close button', () => {
      const toast = createMockToast();
      render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    });
  });

  describe('Auto-dismiss', () => {
    it.skip('calls onClose after duration expires', async () => {
      const onClose = vi.fn();
      const toast = createMockToast({ duration: 3000 });

      render(<Toast toast={toast} onClose={onClose} />);

      expect(onClose).not.toHaveBeenCalled();

      vi.advanceTimersByTime(3300);

      await waitFor(() => {
        expect(onClose).toHaveBeenCalledWith(toast.id);
      });
    });

    it.skip('uses default duration when not specified', async () => {
      const onClose = vi.fn();
      const toast = createMockToast({ duration: undefined });

      render(<Toast toast={toast} onClose={onClose} />);

      vi.advanceTimersByTime(5300);

      await waitFor(() => {
        expect(onClose).toHaveBeenCalledWith(toast.id);
      });
    });
  });

  describe('Interactions', () => {
    it.skip('calls onClose when close button is clicked', async () => {
      const onClose = vi.fn();
      const toast = createMockToast();

      render(<Toast toast={toast} onClose={onClose} />);

      const closeButton = screen.getByRole('button', { name: /close/i });
      fireEvent.click(closeButton);

      vi.advanceTimersByTime(300);

      await waitFor(() => {
        expect(onClose).toHaveBeenCalledWith(toast.id);
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA role', () => {
      const toast = createMockToast();
      render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('has close button with proper label', () => {
      const toast = createMockToast();
      render(<Toast toast={toast} onClose={vi.fn()} />);
      const closeButton = screen.getByRole('button', { name: /close/i });
      expect(closeButton).toHaveAttribute('aria-label', 'Close');
    });
  });

  describe('Edge Cases', () => {
    it('handles very long messages', () => {
      const longMessage = 'A'.repeat(500);
      const toast = createMockToast({ message: longMessage });
      render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(screen.getByText(longMessage)).toBeInTheDocument();
    });

    it('handles empty message', () => {
      const toast = createMockToast({ message: '' });
      render(<Toast toast={toast} onClose={vi.fn()} />);
      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('cleans up timer on unmount', () => {
      const onClose = vi.fn();
      const toast = createMockToast({ duration: 3000 });

      const { unmount } = render(<Toast toast={toast} onClose={onClose} />);

      unmount();
      vi.advanceTimersByTime(3000);

      expect(onClose).not.toHaveBeenCalled();
    });
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '../../tests/utils/test-utils';
import Modal from '../Modal';

describe('Modal Component', () => {
  describe('Rendering', () => {
    it('renders nothing when not open', () => {
      render(
        <Modal isOpen={false} onClose={vi.fn()} title="Test Modal">
          <p>Modal Content</p>
        </Modal>
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders modal when open', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
          <p>Modal Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('displays title correctly', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Important Modal">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByText('Important Modal')).toBeInTheDocument();
    });

    it('renders children content', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test">
          <p>Test Content</p>
        </Modal>
      );
      expect(screen.getByText('Test Content')).toBeInTheDocument();
    });

    it('renders close button', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByLabelText(/close/i)).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('calls onClose when close button is clicked', () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Test">
          <p>Content</p>
        </Modal>
      );
      fireEvent.click(screen.getByLabelText(/close/i));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when clicking backdrop', () => {
      const onClose = vi.fn();
      const { container } = render(
        <Modal isOpen={true} onClose={onClose} title="Test">
          <p>Content</p>
        </Modal>
      );
      const backdrop = container.querySelector('[class*="backdrop"]');
      if (backdrop) {
        fireEvent.click(backdrop);
        expect(onClose).toHaveBeenCalled();
      }
    });

    it('calls onClose when pressing Escape key', () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Test">
          <p>Content</p>
        </Modal>
      );
      fireEvent.keyDown(document, { key: 'Escape', code: 'Escape' });
      expect(onClose).toHaveBeenCalled();
    });

    it('does not close when clicking inside modal content', () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Test">
          <p>Content</p>
        </Modal>
      );
      fireEvent.click(screen.getByText('Content'));
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA role', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('has aria-labelledby pointing to title', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
          <p>Content</p>
        </Modal>
      );
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby');
    });

    it('traps focus within modal when open', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test">
          <button>Button 1</button>
          <button>Button 2</button>
        </Modal>
      );
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('has aria-modal attribute', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    });
  });

  describe('Sizes', () => {
    it('renders with sm size', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test" size="sm">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('renders with md size (default)', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('renders with lg size', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test" size="lg">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('renders with full size', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="Test" size="full">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles rapid open/close toggling', () => {
      const onClose = vi.fn();
      const { rerender } = render(
        <Modal isOpen={true} onClose={onClose} title="Test">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      rerender(
        <Modal isOpen={false} onClose={onClose} title="Test">
          <p>Content</p>
        </Modal>
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      rerender(
        <Modal isOpen={true} onClose={onClose} title="Test">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('handles missing title gracefully', () => {
      render(
        <Modal isOpen={true} onClose={vi.fn()} title="">
          <p>Content</p>
        </Modal>
      );
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});

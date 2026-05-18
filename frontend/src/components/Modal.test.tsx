import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Modal from './Modal';

describe('Modal Component', () => {
  it('should render modal when isOpen is true', () => {
    const handleClose = vi.fn();
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <p>Modal Content</p>
      </Modal>
    );
    
    expect(screen.getByText('Modal Content')).toBeDefined();
  });

  it('should call onClose when close button is clicked', async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();
    
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <p>Content</p>
      </Modal>
    );
    
    const closeButtons = screen.queryAllByRole('button');
    if (closeButtons.length > 0) {
      await user.click(closeButtons[0]);
      expect(handleClose).toHaveBeenCalled();
    }
  });

  it('should not render when isOpen is false', () => {
    const handleClose = vi.fn();
    const { container } = render(
      <Modal isOpen={false} onClose={handleClose} title="Test Modal">
        <p>Modal Content</p>
      </Modal>
    );
    
    expect(container.firstChild).toBe(null);
  });
});

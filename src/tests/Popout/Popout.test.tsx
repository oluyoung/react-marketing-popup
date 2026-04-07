import React from 'react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Popout, type PopoutProps } from '../../components/Popout/Popout';

vi.mock('classnames', () => ({
  default: (...classes: unknown[]) => (classes.filter(Boolean) as string[]).join(' '),
}));

vi.mock('../../constants', () => ({
  zoomPositionAnimations: {
    center: ['zoom-in', 'zoom-out'],
  },
  bouncePositionAnimations: {
    center: ['bounce-in', 'bounce-out'],
  },
  fadePositionAnimations: {
    center: ['fade-in', 'fade-out'],
  },
}));

const mockHandleAnimationEnd = vi.fn();
const mockUseAnimatePresence = vi.fn();

vi.mock('../../hooks/useAnimatePresence', () => ({
  useAnimatePresence: (args: unknown) => mockUseAnimatePresence(args),
}));

const mockContainerRef = { current: null };
vi.mock('../../hooks/useFocusTrap', () => ({
  useFocusTrap: () => mockContainerRef,
}));

const mountedResult = () => ({
  isMounted: true,
  animationClass: 'test-anim-in',
  handleAnimationEnd: mockHandleAnimationEnd,
});

const renderPopout = (props: Partial<PopoutProps> = {}) =>
  render(
    <Popout
      id="popout-test"
      open={true}
      onOpenChange={vi.fn()}
      {...props}
    >
      {props.children ?? <span>Content</span>}
    </Popout>
  );

describe('Popout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAnimatePresence.mockReturnValue(mountedResult());
    document.body.style.overflow = '';
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  // ─── Rendering ───────────────────────────────────────────────────────────────

  describe('rendering', () => {
    test('renders a dialog element with children when isMounted=true', () => {
      renderPopout();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Content')).toBeInTheDocument();
    });

    test('returns null when isMounted=false', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: false,
        animationClass: '',
        handleAnimationEnd: vi.fn(),
      });
      const { container } = renderPopout();
      expect(container.firstChild).toBeNull();
    });

    test('sets role=dialog and aria-modal=true on overlay element', () => {
      renderPopout();
      const overlay = screen.getByRole('dialog');
      expect(overlay).toHaveAttribute('role', 'dialog');
      expect(overlay).toHaveAttribute('aria-modal', 'true');
    });

    test('uses provided id on overlay element', () => {
      renderPopout({ id: 'my-popout' });
      expect(screen.getByRole('dialog')).toHaveAttribute('id', 'my-popout');
    });

    test('renders close button with aria-label=Close', () => {
      renderPopout();
      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });

    // Note: the !body branch at runtime (SSR guard) can't be tested in jsdom
    // without corrupting the test environment, and is intentionally excluded.

    test('content container has tabIndex=-1', () => {
      renderPopout();
      const content = screen.getByRole('dialog').firstElementChild!;
      expect(content).toHaveAttribute('tabindex', '-1');
    });
  });

  // ─── Duration ────────────────────────────────────────────────────────────────

  describe('duration', () => {
    test('applies default 400ms animation duration', () => {
      renderPopout();
      const content = screen.getByRole('dialog').firstElementChild!;
      expect(content).toHaveStyle('animation-duration: 400ms');
    });

    test('applies custom duration value', () => {
      renderPopout({ duration: 800 });
      const content = screen.getByRole('dialog').firstElementChild!;
      expect(content).toHaveStyle('animation-duration: 800ms');
    });
  });

  // ─── Animation selection ─────────────────────────────────────────────────────

  describe('animation selection', () => {
    test('defaults to zoom animation when no animation prop given', () => {
      renderPopout();
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'zoom-in', animationOut: 'zoom-out' })
      );
    });

    test('uses zoom animation when explicitly set', () => {
      renderPopout({ animation: 'zoom' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'zoom-in', animationOut: 'zoom-out' })
      );
    });

    test('uses bounce animation', () => {
      renderPopout({ animation: 'bounce' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'bounce-in', animationOut: 'bounce-out' })
      );
    });

    test('uses fade animation', () => {
      renderPopout({ animation: 'fade' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'fade-in', animationOut: 'fade-out' })
      );
    });

    test('passes open prop to useAnimatePresence', () => {
      renderPopout({ open: false });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ open: false })
      );
    });

    test('applies animationClass from useAnimatePresence on content element', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: true,
        animationClass: 'custom-anim-class',
        handleAnimationEnd: vi.fn(),
      });
      renderPopout();
      const content = screen.getByRole('dialog').firstElementChild!;
      expect(content.className).toContain('custom-anim-class');
    });

    test('always includes animate__animated on content element', () => {
      renderPopout();
      const content = screen.getByRole('dialog').firstElementChild!;
      expect(content.className).toContain('animate__animated');
    });
  });

  // ─── Close behaviour ─────────────────────────────────────────────────────────

  describe('close behaviour', () => {
    test('calls onOpenChange(false) when close button is clicked', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      renderPopout({ onOpenChange });
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test('calls onClose callback when close button is clicked', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      renderPopout({ onClose });
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onClose).toHaveBeenCalled();
    });

    test('does not throw when onClose is undefined and close is clicked', async () => {
      const user = userEvent.setup();
      renderPopout({ onClose: undefined });
      await expect(
        user.click(screen.getByRole('button', { name: 'Close' }))
      ).resolves.not.toThrow();
    });

    test('calls onOpenChange(false) on overlay mousedown when closeOnOverlay=true and target===currentTarget', () => {
      const onOpenChange = vi.fn();
      renderPopout({ closeOnOverlay: true, onOpenChange });
      const overlay = screen.getByRole('dialog');
      fireEvent.mouseDown(overlay, { target: overlay });
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test('does not call onOpenChange on overlay mousedown when closeOnOverlay=false', () => {
      const onOpenChange = vi.fn();
      renderPopout({ closeOnOverlay: false, onOpenChange });
      const overlay = screen.getByRole('dialog');
      fireEvent.mouseDown(overlay, { target: overlay });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not call onOpenChange when mousedown target !== currentTarget', () => {
      const onOpenChange = vi.fn();
      renderPopout({ closeOnOverlay: true, onOpenChange });
      const overlay = screen.getByRole('dialog');
      const child = overlay.firstElementChild as HTMLElement;
      fireEvent.mouseDown(child);
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('auto-closes when isMounted=true, isOk=true, and closeOnOk=true', () => {
      const onOpenChange = vi.fn();
      renderPopout({ isOk: true, closeOnOk: true, onOpenChange });
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test('does not auto-close when isOk=true but closeOnOk=false', () => {
      const onOpenChange = vi.fn();
      renderPopout({ isOk: true, closeOnOk: false, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isOk=false and closeOnOk=true', () => {
      const onOpenChange = vi.fn();
      renderPopout({ isOk: false, closeOnOk: true, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isOk and closeOnOk are both undefined', () => {
      const onOpenChange = vi.fn();
      renderPopout({ onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isMounted=false even with isOk=true and closeOnOk=true', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: false,
        animationClass: '',
        handleAnimationEnd: vi.fn(),
      });
      const onOpenChange = vi.fn();
      renderPopout({ isOk: true, closeOnOk: true, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('calls onClose along with onOpenChange when auto-closing on isOk', () => {
      const onOpenChange = vi.fn();
      const onClose = vi.fn();
      renderPopout({ isOk: true, closeOnOk: true, onOpenChange, onClose });
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onClose).toHaveBeenCalled();
    });
  });

  // ─── Lock scroll ─────────────────────────────────────────────────────────────

  describe('scroll locking', () => {
    test('sets body overflow to hidden when lockScroll=true and open=true', () => {
      renderPopout({ lockScroll: true, open: true });
      expect(document.body.style.overflow).toBe('hidden');
    });

    test('does not set body overflow when lockScroll=false', () => {
      renderPopout({ lockScroll: false, open: true });
      expect(document.body.style.overflow).toBe('');
    });

    test('restores original body overflow when component unmounts with lockScroll=true', () => {
      document.body.style.overflow = 'auto';
      const { unmount } = renderPopout({ lockScroll: true, open: true });
      expect(document.body.style.overflow).toBe('hidden');
      unmount();
      expect(document.body.style.overflow).toBe('auto');
    });

    test('does not modify body overflow when open=false', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: false,
        animationClass: '',
        handleAnimationEnd: vi.fn(),
      });
      renderPopout({ lockScroll: true, open: false });
      expect(document.body.style.overflow).toBe('');
    });
  });

  // ─── AnimationEnd event ──────────────────────────────────────────────────────

  describe('animationEnd event', () => {
    test('calls handleAnimationEnd when animationend fires on content element', () => {
      renderPopout();
      const content = screen.getByRole('dialog').firstElementChild!;
      fireEvent.animationEnd(content);
      expect(mockHandleAnimationEnd).toHaveBeenCalled();
    });
  });

  // ─── ClassNames ──────────────────────────────────────────────────────────────

  describe('classNames', () => {
    test('applies overlayClassName to the overlay element', () => {
      renderPopout({ overlayClassName: 'my-overlay' });
      expect(screen.getByRole('dialog').className).toContain('my-overlay');
    });

    test('applies contentClassName to the content container', () => {
      renderPopout({ contentClassName: 'my-content' });
      expect(screen.getByRole('dialog').firstElementChild!.className).toContain('my-content');
    });

    test('applies closeBtnClassname to the close button', () => {
      renderPopout({ closeBtnClassname: 'my-btn' });
      expect(screen.getByRole('button', { name: 'Close' }).className).toContain('my-btn');
    });

    test('renders without optional classNames without error', () => {
      expect(() => renderPopout()).not.toThrow();
    });
  });

  // ─── elemProps ───────────────────────────────────────────────────────────────

  describe('elemProps', () => {
    test('spreads overlayElProps onto the overlay element', () => {
      renderPopout({ elemProps: { overlayElProps: { 'data-overlay': 'yes' } } });
      expect(screen.getByRole('dialog')).toHaveAttribute('data-overlay', 'yes');
    });

    test('spreads containerElProps onto the content container', () => {
      renderPopout({ elemProps: { containerElProps: { 'data-container': 'yes' } } });
      expect(screen.getByRole('dialog').firstElementChild).toHaveAttribute('data-container', 'yes');
    });

    test('falls back to empty object when overlayElProps is absent', () => {
      renderPopout({ elemProps: { containerElProps: { 'data-only': 'container' } } });
      expect(screen.getByRole('dialog')).not.toHaveAttribute('data-only');
    });

    test('falls back to empty object when containerElProps is absent', () => {
      renderPopout({ elemProps: { overlayElProps: { 'data-only': 'overlay' } } });
      expect(screen.getByRole('dialog').firstElementChild).not.toHaveAttribute('data-only');
    });

    test('handles empty elemProps object without error', () => {
      expect(() => renderPopout({ elemProps: {} })).not.toThrow();
    });

    test('handles undefined elemProps without error', () => {
      expect(() => renderPopout({ elemProps: undefined })).not.toThrow();
    });
  });
});

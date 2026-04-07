import React from 'react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Banner, type BannerProps } from '../../components/Banner/Banner';

vi.mock('classnames', () => ({
  default: (...classes: unknown[]) => (classes.filter(Boolean) as string[]).join(' '),
}));

vi.mock('../../constants', () => ({
  slidePositionAnimations: {
    bottom: ['slide-in-up', 'slide-out-down'],
    top: ['slide-in-down', 'slide-out-up'],
    left: ['slide-in-left', 'slide-out-left'],
    right: ['slide-in-right', 'slide-out-right'],
  },
  bouncePositionAnimations: {
    bottom: ['bounce-in-up', 'bounce-out-down'],
    top: ['bounce-in-down', 'bounce-out-up'],
    left: ['bounce-in-left', 'bounce-out-left'],
    right: ['bounce-in-right', 'bounce-out-right'],
  },
  fadePositionAnimations: {
    bottom: ['fade-in-up', 'fade-out-down'],
    top: ['fade-in-down', 'fade-out-up'],
    left: ['fade-in-left', 'fade-out-left'],
    right: ['fade-in-right', 'fade-out-right'],
  },
}));

const mockHandleAnimationEnd = vi.fn();
const mockUseAnimatePresence = vi.fn();

vi.mock('../../hooks/useAnimatePresence', () => ({
  useAnimatePresence: (args: unknown) => mockUseAnimatePresence(args),
}));

const mountedResult = () => ({
  isMounted: true,
  animationClass: 'test-anim-in',
  handleAnimationEnd: mockHandleAnimationEnd,
});

const renderBanner = (props: Partial<BannerProps> = {}) =>
  render(
    <Banner
      id="banner-test"
      open={true}
      onOpenChange={vi.fn()}
      {...props}
    >
      {props.children ?? <span>Content</span>}
    </Banner>
  );

describe('Banner', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAnimatePresence.mockReturnValue(mountedResult());
  });

  // ─── Rendering ───────────────────────────────────────────────────────────────

  describe('rendering', () => {
    test('renders a dialog element with children when isMounted=true', () => {
      renderBanner();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Content')).toBeInTheDocument();
    });

    test('returns null when isMounted=false', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: false,
        animationClass: '',
        handleAnimationEnd: vi.fn(),
      });
      const { container } = renderBanner();
      expect(container.firstChild).toBeNull();
    });

    test('applies id to the root element', () => {
      renderBanner({ id: 'my-unique-id' });
      expect(screen.getByRole('dialog')).toHaveAttribute('id', 'my-unique-id');
    });

    test('sets role=dialog and aria-modal=true on root element', () => {
      renderBanner();
      const el = screen.getByRole('dialog');
      expect(el).toHaveAttribute('role', 'dialog');
      expect(el).toHaveAttribute('aria-modal', 'true');
    });

    test('renders close button with aria-label=Close', () => {
      renderBanner();
      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });
  });

  // ─── Duration ────────────────────────────────────────────────────────────────

  describe('duration', () => {
    test('applies default 300ms animation duration', () => {
      renderBanner();
      expect(screen.getByRole('dialog')).toHaveStyle('animation-duration: 300ms');
    });

    test('applies custom duration value', () => {
      renderBanner({ duration: 750 });
      expect(screen.getByRole('dialog')).toHaveStyle('animation-duration: 750ms');
    });
  });

  // ─── Positions ───────────────────────────────────────────────────────────────

  describe('positions', () => {
    test('defaults to bottom position', () => {
      renderBanner();
      expect(screen.getByRole('dialog').className).toContain('rmpBanner-bottom');
    });

    test('applies rmpBanner-bottom class for position=bottom', () => {
      renderBanner({ position: 'bottom' });
      expect(screen.getByRole('dialog').className).toContain('rmpBanner-bottom');
    });

    test('applies rmpBanner-top class for position=top', () => {
      renderBanner({ position: 'top' });
      expect(screen.getByRole('dialog').className).toContain('rmpBanner-top');
    });

    test('applies rmpBanner-left class for position=left', () => {
      renderBanner({ position: 'left' });
      expect(screen.getByRole('dialog').className).toContain('rmpBanner-left');
    });

    test('applies rmpBanner-right class for position=right', () => {
      renderBanner({ position: 'right' });
      expect(screen.getByRole('dialog').className).toContain('rmpBanner-right');
    });
  });

  // ─── Animation selection ─────────────────────────────────────────────────────

  describe('animation selection', () => {
    test('defaults to slide animation when no animation prop given', () => {
      renderBanner({ position: 'bottom' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-up', animationOut: 'slide-out-down' })
      );
    });

    test('uses slide animation for bottom when explicitly set', () => {
      renderBanner({ animation: 'slide', position: 'bottom' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-up', animationOut: 'slide-out-down' })
      );
    });

    test('uses slide animation for top position', () => {
      renderBanner({ animation: 'slide', position: 'top' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-down', animationOut: 'slide-out-up' })
      );
    });

    test('uses slide animation for left position', () => {
      renderBanner({ animation: 'slide', position: 'left' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-left', animationOut: 'slide-out-left' })
      );
    });

    test('uses slide animation for right position', () => {
      renderBanner({ animation: 'slide', position: 'right' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-right', animationOut: 'slide-out-right' })
      );
    });

    test('uses fade animation for bottom position', () => {
      renderBanner({ animation: 'fade', position: 'bottom' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'fade-in-up', animationOut: 'fade-out-down' })
      );
    });

    test('uses fade animation for top position', () => {
      renderBanner({ animation: 'fade', position: 'top' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'fade-in-down', animationOut: 'fade-out-up' })
      );
    });

    test('uses fade animation for left position', () => {
      renderBanner({ animation: 'fade', position: 'left' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'fade-in-left', animationOut: 'fade-out-left' })
      );
    });

    test('uses fade animation for right position', () => {
      renderBanner({ animation: 'fade', position: 'right' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'fade-in-right', animationOut: 'fade-out-right' })
      );
    });

    test('uses bounce animation for bottom position', () => {
      renderBanner({ animation: 'bounce', position: 'bottom' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'bounce-in-up', animationOut: 'bounce-out-down' })
      );
    });

    test('uses bounce animation for top position', () => {
      renderBanner({ animation: 'bounce', position: 'top' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'bounce-in-down', animationOut: 'bounce-out-up' })
      );
    });

    test('uses bounce animation for left position', () => {
      renderBanner({ animation: 'bounce', position: 'left' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'bounce-in-left', animationOut: 'bounce-out-left' })
      );
    });

    test('uses bounce animation for right position', () => {
      renderBanner({ animation: 'bounce', position: 'right' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'bounce-in-right', animationOut: 'bounce-out-right' })
      );
    });

    test('passes open prop to useAnimatePresence', () => {
      renderBanner({ open: false });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ open: false })
      );
    });

    test('applies animationClass from useAnimatePresence on root element', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: true,
        animationClass: 'custom-anim-class',
        handleAnimationEnd: vi.fn(),
      });
      renderBanner();
      expect(screen.getByRole('dialog').className).toContain('custom-anim-class');
    });

    test('always includes animate__animated on root element', () => {
      renderBanner();
      expect(screen.getByRole('dialog').className).toContain('animate__animated');
    });
  });

  // ─── Close behaviour ─────────────────────────────────────────────────────────

  describe('close behaviour', () => {
    test('calls onOpenChange(false) when close button is clicked', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      renderBanner({ onOpenChange });
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test('calls onClose callback when close button is clicked', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      renderBanner({ onClose });
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onClose).toHaveBeenCalled();
    });

    test('does not throw when onClose is undefined and close button is clicked', async () => {
      const user = userEvent.setup();
      renderBanner({ onClose: undefined });
      await expect(
        user.click(screen.getByRole('button', { name: 'Close' }))
      ).resolves.not.toThrow();
    });

    test('auto-closes when isMounted=true, isOk=true, and closeOnOk=true', () => {
      const onOpenChange = vi.fn();
      renderBanner({ isOk: true, closeOnOk: true, onOpenChange });
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test('does not auto-close when isOk=true but closeOnOk=false', () => {
      const onOpenChange = vi.fn();
      renderBanner({ isOk: true, closeOnOk: false, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isOk=false and closeOnOk=true', () => {
      const onOpenChange = vi.fn();
      renderBanner({ isOk: false, closeOnOk: true, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isOk and closeOnOk are both undefined', () => {
      const onOpenChange = vi.fn();
      renderBanner({ onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isMounted=false even with isOk=true and closeOnOk=true', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: false,
        animationClass: '',
        handleAnimationEnd: vi.fn(),
      });
      const onOpenChange = vi.fn();
      renderBanner({ isOk: true, closeOnOk: true, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('calls onClose along with onOpenChange when auto-closing on isOk', () => {
      const onOpenChange = vi.fn();
      const onClose = vi.fn();
      renderBanner({ isOk: true, closeOnOk: true, onOpenChange, onClose });
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onClose).toHaveBeenCalled();
    });
  });

  // ─── AnimationEnd event ──────────────────────────────────────────────────────

  describe('animationEnd event', () => {
    test('calls handleAnimationEnd when animationend fires on root element', () => {
      renderBanner();
      fireEvent.animationEnd(screen.getByRole('dialog'));
      expect(mockHandleAnimationEnd).toHaveBeenCalled();
    });
  });

  // ─── ClassNames ──────────────────────────────────────────────────────────────

  describe('classNames', () => {
    test('applies containerClassName to the root element', () => {
      renderBanner({ containerClassName: 'my-outer' });
      expect(screen.getByRole('dialog').className).toContain('my-outer');
    });

    test('applies contentClassName to the content wrapper', () => {
      renderBanner({ contentClassName: 'my-inner' });
      expect(screen.getByText('Content').parentElement!.className).toContain('my-inner');
    });

    test('applies closeBtnClassname to the close button', () => {
      renderBanner({ closeBtnClassname: 'my-btn' });
      expect(screen.getByRole('button', { name: 'Close' }).className).toContain('my-btn');
    });

    test('renders without optional classNames without error', () => {
      expect(() => renderBanner()).not.toThrow();
    });
  });

  // ─── elemProps ───────────────────────────────────────────────────────────────

  describe('elemProps', () => {
    test('spreads containerElProps onto the root element', () => {
      renderBanner({
        elemProps: { containerElProps: { 'data-container': 'yes' } },
      });
      expect(screen.getByRole('dialog')).toHaveAttribute('data-container', 'yes');
    });

    test('spreads contentElProps onto the content wrapper', () => {
      renderBanner({
        elemProps: { contentElProps: { 'data-content': 'yes' } },
      });
      expect(screen.getByText('Content').parentElement).toHaveAttribute('data-content', 'yes');
    });

    test('falls back to empty object when containerElProps is absent', () => {
      renderBanner({ elemProps: { contentElProps: { 'data-only': 'content' } } });
      expect(screen.getByRole('dialog')).not.toHaveAttribute('data-only');
    });

    test('falls back to empty object when contentElProps is absent', () => {
      renderBanner({ elemProps: { containerElProps: { 'data-only': 'container' } } });
      expect(screen.getByText('Content').parentElement).not.toHaveAttribute('data-only');
    });

    test('handles empty elemProps object without error', () => {
      expect(() => renderBanner({ elemProps: {} })).not.toThrow();
    });

    test('handles undefined elemProps without error', () => {
      expect(() => renderBanner({ elemProps: undefined })).not.toThrow();
    });
  });
});

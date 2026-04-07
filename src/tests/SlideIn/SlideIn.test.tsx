import React from 'react';
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SlideIn, type SlideInProps } from '../../components/SlideIn/SlideIn';

vi.mock('classnames', () => ({
  default: (...classes: unknown[]) => (classes.filter(Boolean) as string[]).join(' '),
}));

vi.mock('../../constants', () => ({
  slidePositionAnimations: {
    left: ['slide-in-left', 'slide-out-left'],
    right: ['slide-in-right', 'slide-out-right'],
  },
  bouncePositionAnimations: {
    left: ['bounce-in-left', 'bounce-out-left'],
    right: ['bounce-in-right', 'bounce-out-right'],
  },
  fadePositionAnimations: {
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

const renderSlideIn = (props: Partial<SlideInProps> = {}) =>
  render(
    <SlideIn
      id="slidein-test"
      open={true}
      onOpenChange={vi.fn()}
      {...props}
    >
      {props.children ?? <span>Content</span>}
    </SlideIn>
  );

describe('SlideIn', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAnimatePresence.mockReturnValue(mountedResult());
  });

  // ─── Rendering ───────────────────────────────────────────────────────────────

  describe('rendering', () => {
    test('renders dialog element with children when isMounted=true', () => {
      renderSlideIn();
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Content')).toBeInTheDocument();
    });

    test('returns null when isMounted=false', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: false,
        animationClass: '',
        handleAnimationEnd: vi.fn(),
      });
      const { container } = renderSlideIn();
      expect(container.firstChild).toBeNull();
    });

    test('sets role=dialog and aria-modal=true on container element', () => {
      renderSlideIn();
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('role', 'dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    test('renders close button with aria-label=Close', () => {
      renderSlideIn();
      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });
  });

  // ─── Duration ────────────────────────────────────────────────────────────────

  describe('duration', () => {
    test('applies default 300ms animation duration', () => {
      renderSlideIn();
      expect(screen.getByRole('dialog')).toHaveStyle('animation-duration: 300ms');
    });

    test('applies custom duration value', () => {
      renderSlideIn({ duration: 600 });
      expect(screen.getByRole('dialog')).toHaveStyle('animation-duration: 600ms');
    });
  });

  // ─── Position ────────────────────────────────────────────────────────────────

  describe('position', () => {
    test('defaults to left position on wrapper element', () => {
      renderSlideIn();
      const wrapper = screen.getByRole('dialog').parentElement!;
      expect(wrapper.className).toContain('rmpSlidein-left');
    });

    test('applies rmpSlidein-left class for position=left', () => {
      renderSlideIn({ position: 'left' });
      expect(screen.getByRole('dialog').parentElement!.className).toContain('rmpSlidein-left');
    });

    test('applies rmpSlidein-right class for position=right', () => {
      renderSlideIn({ position: 'right' });
      expect(screen.getByRole('dialog').parentElement!.className).toContain('rmpSlidein-right');
    });
  });

  // ─── Animation selection ─────────────────────────────────────────────────────

  describe('animation selection', () => {
    test('defaults to slide animation when no animation prop given', () => {
      renderSlideIn({ position: 'left' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-left', animationOut: 'slide-out-left' })
      );
    });

    test('uses slide animation for left when explicitly set', () => {
      renderSlideIn({ animation: 'slide', position: 'left' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-left', animationOut: 'slide-out-left' })
      );
    });

    test('uses slide animation for right position', () => {
      renderSlideIn({ animation: 'slide', position: 'right' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'slide-in-right', animationOut: 'slide-out-right' })
      );
    });

    test('uses bounce animation for left position', () => {
      renderSlideIn({ animation: 'bounce', position: 'left' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'bounce-in-left', animationOut: 'bounce-out-left' })
      );
    });

    test('uses bounce animation for right position', () => {
      renderSlideIn({ animation: 'bounce', position: 'right' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'bounce-in-right', animationOut: 'bounce-out-right' })
      );
    });

    test('uses fade animation for left position', () => {
      renderSlideIn({ animation: 'fade', position: 'left' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'fade-in-left', animationOut: 'fade-out-left' })
      );
    });

    test('uses fade animation for right position', () => {
      renderSlideIn({ animation: 'fade', position: 'right' });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ animationIn: 'fade-in-right', animationOut: 'fade-out-right' })
      );
    });

    test('passes open prop to useAnimatePresence', () => {
      renderSlideIn({ open: false });
      expect(mockUseAnimatePresence).toHaveBeenCalledWith(
        expect.objectContaining({ open: false })
      );
    });

    test('applies animationClass from useAnimatePresence on dialog element', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: true,
        animationClass: 'custom-anim-class',
        handleAnimationEnd: vi.fn(),
      });
      renderSlideIn();
      expect(screen.getByRole('dialog').className).toContain('custom-anim-class');
    });

    test('always includes animate__animated on dialog element', () => {
      renderSlideIn();
      expect(screen.getByRole('dialog').className).toContain('animate__animated');
    });
  });

  // ─── Close behaviour ─────────────────────────────────────────────────────────

  describe('close behaviour', () => {
    test('calls onOpenChange(false) when close button is clicked', async () => {
      const user = userEvent.setup();
      const onOpenChange = vi.fn();
      renderSlideIn({ onOpenChange });
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test('calls onClose callback when close button is clicked', async () => {
      const user = userEvent.setup();
      const onClose = vi.fn();
      renderSlideIn({ onClose });
      await user.click(screen.getByRole('button', { name: 'Close' }));
      expect(onClose).toHaveBeenCalled();
    });

    test('does not throw when onClose is undefined and close is clicked', async () => {
      const user = userEvent.setup();
      renderSlideIn({ onClose: undefined });
      await expect(
        user.click(screen.getByRole('button', { name: 'Close' }))
      ).resolves.not.toThrow();
    });

    test('auto-closes when isMounted=true and isOk=true', () => {
      const onOpenChange = vi.fn();
      renderSlideIn({ isOk: true, onOpenChange });
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    test('does not auto-close when isOk=false', () => {
      const onOpenChange = vi.fn();
      renderSlideIn({ isOk: false, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isOk is undefined', () => {
      const onOpenChange = vi.fn();
      renderSlideIn({ onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not auto-close when isMounted=false even with isOk=true', () => {
      mockUseAnimatePresence.mockReturnValue({
        isMounted: false,
        animationClass: '',
        handleAnimationEnd: vi.fn(),
      });
      const onOpenChange = vi.fn();
      renderSlideIn({ isOk: true, onOpenChange });
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('calls onClose along with onOpenChange when isOk=true auto-closes', () => {
      const onOpenChange = vi.fn();
      const onClose = vi.fn();
      renderSlideIn({ isOk: true, onOpenChange, onClose });
      expect(onOpenChange).toHaveBeenCalledWith(false);
      expect(onClose).toHaveBeenCalled();
    });
  });

  // ─── AnimationEnd event ──────────────────────────────────────────────────────

  describe('animationEnd event', () => {
    test('calls handleAnimationEnd when animationend fires on dialog', () => {
      renderSlideIn();
      fireEvent.animationEnd(screen.getByRole('dialog'));
      expect(mockHandleAnimationEnd).toHaveBeenCalled();
    });
  });

  // ─── ClassNames ──────────────────────────────────────────────────────────────

  describe('classNames', () => {
    test('applies wrapperClassName to the root wrapper element', () => {
      renderSlideIn({ wrapperClassName: 'my-wrapper' });
      expect(screen.getByRole('dialog').parentElement!.className).toContain('my-wrapper');
    });

    test('applies containerClassName to the dialog element', () => {
      renderSlideIn({ containerClassName: 'my-container' });
      expect(screen.getByRole('dialog').className).toContain('my-container');
    });

    test('applies contentClassName to the content wrapper', () => {
      renderSlideIn({ contentClassName: 'my-content' });
      expect(screen.getByText('Content').parentElement!.className).toContain('my-content');
    });

    test('applies closeBtnClassname to the close button', () => {
      renderSlideIn({ closeBtnClassname: 'my-btn' });
      expect(screen.getByRole('button', { name: 'Close' }).className).toContain('my-btn');
    });

    test('renders without any optional classNames without error', () => {
      expect(() => renderSlideIn()).not.toThrow();
    });
  });

  // ─── elemProps ───────────────────────────────────────────────────────────────

  describe('elemProps', () => {
    test('spreads wrapperElProps onto the root wrapper element', () => {
      renderSlideIn({ elemProps: { wrapperElProps: { 'data-wrapper': 'yes' } } });
      expect(screen.getByRole('dialog').parentElement!).toHaveAttribute('data-wrapper', 'yes');
    });

    test('spreads containerElProps onto the dialog element', () => {
      renderSlideIn({ elemProps: { containerElProps: { 'data-container': 'yes' } } });
      expect(screen.getByRole('dialog')).toHaveAttribute('data-container', 'yes');
    });

    test('spreads contentElProps onto the content wrapper', () => {
      renderSlideIn({ elemProps: { contentElProps: { 'data-content': 'yes' } } });
      expect(screen.getByText('Content').parentElement).toHaveAttribute('data-content', 'yes');
    });

    test('falls back to empty object when wrapperElProps is absent', () => {
      renderSlideIn({ elemProps: { containerElProps: { 'data-only': 'container' } } });
      expect(screen.getByRole('dialog').parentElement!).not.toHaveAttribute('data-only');
    });

    test('falls back to empty object when containerElProps is absent', () => {
      renderSlideIn({ elemProps: { wrapperElProps: { 'data-only': 'wrapper' } } });
      expect(screen.getByRole('dialog')).not.toHaveAttribute('data-only');
    });

    test('falls back to empty object when contentElProps is absent', () => {
      renderSlideIn({ elemProps: { containerElProps: { 'data-only': 'container' } } });
      expect(screen.getByText('Content').parentElement).not.toHaveAttribute('data-only');
    });

    test('handles empty elemProps object without error', () => {
      expect(() => renderSlideIn({ elemProps: {} })).not.toThrow();
    });

    test('handles undefined elemProps without error', () => {
      expect(() => renderSlideIn({ elemProps: undefined })).not.toThrow();
    });
  });
});

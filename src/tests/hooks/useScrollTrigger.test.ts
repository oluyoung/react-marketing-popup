import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useScrollTrigger } from '../../hooks/useScrollTrigger';

const setScrollState = (scrollTop: number, scrollHeight: number, clientHeight: number) => {
  Object.defineProperty(document.documentElement, 'scrollTop', {
    value: scrollTop,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    value: scrollHeight,
    configurable: true,
  });
  Object.defineProperty(document.documentElement, 'clientHeight', {
    value: clientHeight,
    configurable: true,
  });
};

describe('useScrollTrigger', () => {
  let addSpy: ReturnType<typeof vi.spyOn>;
  let removeSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    setScrollState(0, 1000, 500);
    addSpy = vi.spyOn(window, 'addEventListener');
    removeSpy = vi.spyOn(window, 'removeEventListener');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const setup = (percent?: number, onOpenChange?: (v: boolean) => void) =>
    renderHook(() => useScrollTrigger({ percent, onOpenChange }));

  // ─── Initial state ────────────────────────────────────────────────────────────

  describe('initial state', () => {
    test('returns fired=false when scroll position is below threshold', () => {
      const { result } = setup(50);
      expect(result.current[0]).toBe(false);
    });

    test('fires immediately if page is already scrolled past threshold on mount', () => {
      setScrollState(300, 500, 100); // 300 / (500-100) = 75%
      const { result } = setup(50);
      expect(result.current[0]).toBe(true);
    });

    test('attaches a passive scroll listener on mount', () => {
      setup(50);
      expect(addSpy).toHaveBeenCalledWith('scroll', expect.any(Function), { passive: true });
    });
  });

  // ─── Scroll threshold ─────────────────────────────────────────────────────────

  describe('scroll threshold', () => {
    test('fires when user scrolls past the threshold', () => {
      const { result } = setup(50);

      expect(result.current[0]).toBe(false);

      act(() => {
        setScrollState(60, 100, 50); // 60 / 50 = 120% — well past threshold
        window.dispatchEvent(new Event('scroll'));
      });

      expect(result.current[0]).toBe(true);
    });

    test('does not fire when scroll position is below threshold', () => {
      const { result } = setup(50);

      act(() => {
        setScrollState(10, 100, 50); // 10 / 50 = 20% — below 50%
        window.dispatchEvent(new Event('scroll'));
      });

      expect(result.current[0]).toBe(false);
    });

    test('uses 50% as default threshold', () => {
      setScrollState(300, 500, 100); // 300 / 400 = 75% > 50%
      const { result } = setup(); // no argument → default 50
      expect(result.current[0]).toBe(true);
    });
  });

  // ─── onOpenChange callback ────────────────────────────────────────────────────

  describe('onOpenChange callback', () => {
    test('calls onOpenChange(true) when scroll threshold is crossed', () => {
      const onOpenChange = vi.fn();
      setup(50, onOpenChange);

      act(() => {
        setScrollState(60, 100, 50);
        window.dispatchEvent(new Event('scroll'));
      });

      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    test('calls onOpenChange(true) immediately when already past threshold on mount', () => {
      setScrollState(300, 500, 100); // 75% > 50%
      const onOpenChange = vi.fn();
      setup(50, onOpenChange);

      expect(onOpenChange).toHaveBeenCalledWith(true);
    });

    test('does not call onOpenChange when scroll is below threshold', () => {
      const onOpenChange = vi.fn();
      setup(50, onOpenChange);

      act(() => {
        setScrollState(10, 100, 50); // 20%
        window.dispatchEvent(new Event('scroll'));
      });

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  // ─── Once fired ───────────────────────────────────────────────────────────────

  describe('once fired', () => {
    test('does not re-attach listener after fired=true', () => {
      const { result, rerender } = setup(50);

      act(() => result.current[1](true)); // manually set fired
      rerender();

      // Only one call from initial mount — no second add after fire
      expect(addSpy).toHaveBeenCalledTimes(1);
    });

    test('does not call onOpenChange after first fire (subsequent scroll events ignored)', () => {
      const onOpenChange = vi.fn();
      setup(50, onOpenChange);

      // First scroll event crosses threshold → onOpenChange called, fired=true
      act(() => {
        setScrollState(60, 100, 50);
        window.dispatchEvent(new Event('scroll'));
      });

      expect(onOpenChange).toHaveBeenCalledWith(true);
      onOpenChange.mockClear();

      // After re-render with fired=true, listener is removed — no more calls
      act(() => {
        window.dispatchEvent(new Event('scroll'));
      });

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  // ─── Manual setter ────────────────────────────────────────────────────────────

  describe('manual setter', () => {
    test('setFired can manually set fired=true', () => {
      const { result } = setup(50);
      expect(result.current[0]).toBe(false);

      act(() => result.current[1](true));

      expect(result.current[0]).toBe(true);
    });
  });

  // ─── Cleanup ─────────────────────────────────────────────────────────────────

  describe('cleanup', () => {
    test('removes scroll listener on unmount', () => {
      const { unmount } = setup(50);
      unmount();
      expect(removeSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    });
  });
});

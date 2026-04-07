import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useInactivityTrigger } from '../../hooks/useInactivityTrigger';

const TRACKED_EVENTS = [
  'mousemove',
  'mousemove',
  'mousedown',
  'click',
  'keydown',
  'keypress',
  'keyup',
  'scroll',
  'touchstart',
  'touchmove',
  'resize',
  'blur',
  'focus',
] as const;

describe('useInactivityTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  const setup = (ms?: number, onOpenChange?: (v: boolean) => void) =>
    renderHook(() => useInactivityTrigger({ ms, onOpenChange }));

  // ─── Initial state ────────────────────────────────────────────────────────────

  describe('initial state', () => {
    test('returns fired=false on mount', () => {
      const { result } = setup(5000);
      expect(result.current[0]).toBe(false);
    });
  });

  // ─── Event listeners ─────────────────────────────────────────────────────────

  describe('event listeners', () => {
    test('attaches passive listeners for all tracked events on mount', () => {
      const addSpy = vi.spyOn(window, 'addEventListener');
      setup(5000);

      TRACKED_EVENTS.forEach((event) => {
        expect(addSpy).toHaveBeenCalledWith(event, expect.any(Function), { passive: true });
      });
    });

    test('does not re-attach listeners after fired=true', () => {
      const addSpy = vi.spyOn(window, 'addEventListener');
      const { result, rerender } = setup(2000);

      act(() => result.current[1](true));
      rerender();

      expect(addSpy).toHaveBeenCalledTimes(TRACKED_EVENTS.length); // initial mount only
    });
  });

  // ─── Timer ───────────────────────────────────────────────────────────────────

  describe('timer', () => {
    test('fires after the inactivity period elapses', () => {
      const { result } = setup(2000);

      act(() => vi.advanceTimersByTime(1999));
      expect(result.current[0]).toBe(false);

      act(() => vi.advanceTimersByTime(1));
      expect(result.current[0]).toBe(true);
    });
  });

  // ─── onOpenChange callback ────────────────────────────────────────────────────

  describe('onOpenChange callback', () => {
    test('calls onOpenChange(true) when inactivity period elapses', () => {
      const onOpenChange = vi.fn();
      setup(2000, onOpenChange);

      act(() => vi.advanceTimersByTime(2000));

      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    test('does not call onOpenChange before inactivity period elapses', () => {
      const onOpenChange = vi.fn();
      setup(2000, onOpenChange);

      act(() => vi.advanceTimersByTime(1999));

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  // ─── Activity reset ───────────────────────────────────────────────────────────

  describe('activity reset', () => {
    test('resets the timer when user activity is detected', () => {
      const { result } = setup(3000);

      act(() => vi.advanceTimersByTime(2000));

      act(() => window.dispatchEvent(new Event('mousemove')));

      // Should NOT fire at original 3000ms mark
      act(() => vi.advanceTimersByTime(1500));
      expect(result.current[0]).toBe(false);

      // Should fire after a full new interval from the reset
      act(() => vi.advanceTimersByTime(1500));
      expect(result.current[0]).toBe(true);
    });
  });

  // ─── Manual setter ────────────────────────────────────────────────────────────

  describe('manual setter', () => {
    test('setFired can immediately set fired=true', () => {
      const clearSpy = vi.spyOn(window, 'clearTimeout');
      const { result } = setup(5000);

      expect(result.current[0]).toBe(false);

      act(() => result.current[1](true));

      expect(result.current[0]).toBe(true);
      expect(clearSpy).toHaveBeenCalled();
    });
  });

  // ─── Cleanup ─────────────────────────────────────────────────────────────────

  describe('cleanup', () => {
    test('removes all event listeners and clears the timer on unmount', () => {
      const removeSpy = vi.spyOn(window, 'removeEventListener');
      const clearSpy = vi.spyOn(window, 'clearTimeout');

      const { unmount } = setup(4000);
      unmount();

      TRACKED_EVENTS.forEach((event) => {
        expect(removeSpy).toHaveBeenCalledWith(event, expect.any(Function));
      });
      expect(clearSpy).toHaveBeenCalled();
    });

    test('does not call onOpenChange after unmount', () => {
      const onOpenChange = vi.fn();
      const { unmount } = setup(500, onOpenChange);

      unmount();
      act(() => vi.advanceTimersByTime(500));

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });
});

import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTimerTrigger } from '../../hooks/useTimerTrigger';

describe('useTimerTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
  });

  const setup = (ms?: number, onOpenChange?: (v: boolean) => void) =>
    renderHook(() => useTimerTrigger({ ms, onOpenChange }));

  // ─── Initial state ────────────────────────────────────────────────────────────

  describe('initial state', () => {
    test('returns fired=false before the timer elapses', () => {
      const { result } = setup();
      expect(result.current[0]).toBe(false);
    });
  });

  // ─── Timer firing ─────────────────────────────────────────────────────────────

  describe('timer firing', () => {
    test('fires after the default 3000ms', () => {
      const { result } = setup();

      act(() => vi.advanceTimersByTime(3000));

      expect(result.current[0]).toBe(true);
    });

    test('fires after a custom duration', () => {
      const { result } = setup(5000);

      act(() => vi.advanceTimersByTime(4999));
      expect(result.current[0]).toBe(false);

      act(() => vi.advanceTimersByTime(1));
      expect(result.current[0]).toBe(true);
    });

    test('does not fire when ms <= 0', () => {
      const { result } = setup(0);

      act(() => vi.advanceTimersByTime(1000));

      expect(result.current[0]).toBe(false);
    });

    test('does not fire when ms is negative', () => {
      const { result } = setup(-1);

      act(() => vi.advanceTimersByTime(5000));

      expect(result.current[0]).toBe(false);
    });
  });

  // ─── onOpenChange callback ────────────────────────────────────────────────────

  describe('onOpenChange callback', () => {
    test('calls onOpenChange(true) when timer fires', () => {
      const onOpenChange = vi.fn();
      setup(1000, onOpenChange);

      act(() => vi.advanceTimersByTime(1000));

      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    test('does not call onOpenChange before timer elapses', () => {
      const onOpenChange = vi.fn();
      setup(2000, onOpenChange);

      act(() => vi.advanceTimersByTime(1999));

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not call onOpenChange when ms <= 0', () => {
      const onOpenChange = vi.fn();
      setup(0, onOpenChange);

      act(() => vi.advanceTimersByTime(5000));

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  // ─── Manual setter ────────────────────────────────────────────────────────────

  describe('manual setter', () => {
    test('setFired can manually set fired=true before timer elapses', () => {
      const { result } = setup();

      act(() => result.current[1](true));

      expect(result.current[0]).toBe(true);
    });

    test('does not fire timer again after manually setting fired=true', () => {
      const onOpenChange = vi.fn();
      const { result } = setup(1000, onOpenChange);

      act(() => result.current[1](true));
      onOpenChange.mockClear();

      act(() => vi.advanceTimersByTime(1000));

      expect(onOpenChange).not.toHaveBeenCalled();
    });
  });

  // ─── Cleanup ─────────────────────────────────────────────────────────────────

  describe('cleanup', () => {
    test('clears the timeout on unmount', () => {
      const clearSpy = vi.spyOn(window, 'clearTimeout');

      const { unmount } = setup(3000);
      unmount();

      expect(clearSpy).toHaveBeenCalled();
      clearSpy.mockRestore();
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

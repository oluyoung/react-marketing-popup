import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useExitTrigger } from '../../hooks/useExitTrigger';

describe('useExitTrigger', () => {
  let addEventSpy: ReturnType<typeof vi.spyOn>;
  let removeEventSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    addEventSpy = vi.spyOn(document, 'addEventListener');
    removeEventSpy = vi.spyOn(document, 'removeEventListener');
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  const triggerMouseOut = (y: number, relatedTarget: EventTarget | null = null) => {
    const event = new MouseEvent('mouseout', { clientY: y, relatedTarget, bubbles: true });
    document.dispatchEvent(event);
  };

  const setup = (options?: Parameters<typeof useExitTrigger>[0]) =>
    renderHook(() => useExitTrigger(options));

  // ─── Initial state ────────────────────────────────────────────────────────────

  describe('initial state', () => {
    test('returns fired=false on mount', () => {
      const { result } = setup({ onOpenChange: vi.fn() });
      expect(result.current[0]).toBe(false);
    });
  });

  // ─── Firing conditions ────────────────────────────────────────────────────────

  describe('firing conditions', () => {
    test('fires when mouse leaves the top zone (no relatedTarget)', () => {
      const { result } = setup({ topZonePx: 50, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(20));

      expect(result.current[0]).toBe(true);
    });

    test('does not fire when mouse leaves below the top zone', () => {
      const { result } = setup({ topZonePx: 50, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(200));

      expect(result.current[0]).toBe(false);
    });

    test('does not fire when relatedTarget exists (mouse moved to another element)', () => {
      const { result } = setup({ onOpenChange: vi.fn() });

      act(() => triggerMouseOut(10, document.body));

      expect(result.current[0]).toBe(false);
    });
  });

  // ─── onOpenChange callback ────────────────────────────────────────────────────

  describe('onOpenChange callback', () => {
    test('calls onOpenChange(true) when exit intent fires', () => {
      const onOpenChange = vi.fn();
      setup({ topZonePx: 50, onOpenChange });

      act(() => triggerMouseOut(10));

      expect(onOpenChange).toHaveBeenCalledWith(true);
      expect(onOpenChange).toHaveBeenCalledTimes(1);
    });

    test('does not call onOpenChange when mouse leaves below top zone', () => {
      const onOpenChange = vi.fn();
      setup({ topZonePx: 50, onOpenChange });

      act(() => triggerMouseOut(200));

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('does not call onOpenChange when relatedTarget is present', () => {
      const onOpenChange = vi.fn();
      setup({ onOpenChange });

      act(() => triggerMouseOut(10, document.body));

      expect(onOpenChange).not.toHaveBeenCalled();
    });

    test('calls onOpenChange(true) after delay when delayMs > 0', () => {
      const onOpenChange = vi.fn();
      setup({ delayMs: 500, topZonePx: 50, onOpenChange });

      act(() => triggerMouseOut(10));
      expect(onOpenChange).not.toHaveBeenCalled();

      act(() => vi.advanceTimersByTime(500));
      expect(onOpenChange).toHaveBeenCalledWith(true);
    });
  });

  // ─── Delay ───────────────────────────────────────────────────────────────────

  describe('delay', () => {
    test('fires immediately by default (delayMs=0)', () => {
      const { result } = setup({ topZonePx: 50, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(10));

      expect(result.current[0]).toBe(true);
    });

    test('does not fire before delay elapses when delayMs > 0', () => {
      const { result } = setup({ delayMs: 500, topZonePx: 50, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(10));
      expect(result.current[0]).toBe(false);

      act(() => vi.advanceTimersByTime(499));
      expect(result.current[0]).toBe(false);
    });

    test('fires after delay elapses when delayMs > 0', () => {
      const { result } = setup({ delayMs: 500, topZonePx: 50, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(10));

      act(() => vi.advanceTimersByTime(500));

      expect(result.current[0]).toBe(true);
    });

    test('clears pending timeout on unmount', () => {
      const clearSpy = vi.spyOn(window, 'clearTimeout');

      const { unmount } = setup({ delayMs: 300, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(10));
      unmount();

      expect(clearSpy).toHaveBeenCalled();
    });
  });

  // ─── topZonePx option ─────────────────────────────────────────────────────────

  describe('topZonePx option', () => {
    test('respects a custom topZonePx boundary', () => {
      const { result } = setup({ topZonePx: 10, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(15)); // outside the 10px zone
      expect(result.current[0]).toBe(false);

      act(() => triggerMouseOut(5)); // inside the 10px zone
      expect(result.current[0]).toBe(true);
    });
  });

  // ─── once option ─────────────────────────────────────────────────────────────

  describe('once option', () => {
    test('does not re-fire after the first trigger when once=true (default)', () => {
      const { result } = setup({ topZonePx: 50, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(10));
      expect(result.current[0]).toBe(true);

      // Attempt a second trigger
      act(() => triggerMouseOut(10));
      expect(result.current[0]).toBe(true); // value unchanged, no side-effects
    });

    test('allows re-firing when once=false', () => {
      const { result } = setup({ once: false, topZonePx: 50, onOpenChange: vi.fn() });

      act(() => triggerMouseOut(10));
      expect(result.current[0]).toBe(true);

      act(() => result.current[1](false)); // manually reset
      expect(result.current[0]).toBe(false);

      act(() => triggerMouseOut(10));
      expect(result.current[0]).toBe(true);
    });
  });

  // ─── Lifecycle ───────────────────────────────────────────────────────────────

  describe('lifecycle', () => {
    test('attaches a mouseout listener on mount', () => {
      setup({ onOpenChange: vi.fn() });
      expect(addEventSpy).toHaveBeenCalledWith('mouseout', expect.any(Function));
    });

    test('removes mouseout listener on unmount', () => {
      const { unmount } = setup({ onOpenChange: vi.fn() });
      unmount();
      expect(removeEventSpy).toHaveBeenCalled();
    });

    test('re-runs the effect when options change', () => {
      const { rerender } = renderHook(
        (props: Parameters<typeof useExitTrigger>[0]) => useExitTrigger(props),
        { initialProps: { topZonePx: 20, onOpenChange: vi.fn() } }
      );

      expect(addEventSpy).toHaveBeenCalledTimes(1);

      rerender({ topZonePx: 30, onOpenChange: vi.fn() });

      expect(removeEventSpy).toHaveBeenCalledTimes(1);
      expect(addEventSpy).toHaveBeenCalledTimes(2);
    });
  });
});

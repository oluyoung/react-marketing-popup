import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTriggerPersistence } from '../../hooks/useTriggerPersistence';

describe('useTriggerPersistence', () => {
  let store: Record<string, string>;

  beforeEach(() => {
    store = {};
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation((k) => store[k as string] ?? null);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation((k, v) => { store[k as string] = String(v); });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation((k) => { delete store[k as string]; });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const setup = (props: Parameters<typeof useTriggerPersistence>[0]) =>
    renderHook((p) => useTriggerPersistence(p), { initialProps: props });

  // ─── Initial state ────────────────────────────────────────────────────────────

  describe('initial state', () => {
    test('hasSeen() returns false when key is not in storage', () => {
      const { result } = setup({ id: 'fresh', fired: false, open: false });
      expect(result.current.hasSeen()).toBe(false);
    });

    test('hasSeen() returns true when key is already in storage', () => {
      store['seen-key'] = '1';
      const { result } = setup({ id: 'seen-key', fired: false, open: false });
      expect(result.current.hasSeen()).toBe(true);
    });
  });

  // ─── fired && !open → markSeen ────────────────────────────────────────────────

  describe('marks seen when fired and popup is closed', () => {
    test('marks as seen when fired=true and open=false', () => {
      setup({ id: 'fired-closed', fired: true, open: false });
      expect(store['fired-closed']).toBe('1');
    });

    test('does not mark as seen when fired=false', () => {
      setup({ id: 'not-fired', fired: false, open: false });
      expect(store['not-fired']).toBeUndefined();
    });

    test('does not mark as seen when fired=true but open=true (popup still showing)', () => {
      setup({ id: 'fired-open', fired: true, open: true });
      expect(store['fired-open']).toBeUndefined();
    });

    test('marks as seen when open transitions from true to false after firing', () => {
      const { rerender } = setup({ id: 'close-after-fire', fired: true, open: true });
      expect(store['close-after-fire']).toBeUndefined();

      act(() => {
        rerender({ id: 'close-after-fire', fired: true, open: false });
      });

      expect(store['close-after-fire']).toBe('1');
    });
  });

  // ─── isOk marks as seen ───────────────────────────────────────────────────────

  describe('isOk marks as seen', () => {
    test('marks as seen when isOk becomes true', () => {
      const { rerender } = setup({ id: 'ok-key', fired: true, open: true, isOk: false });
      expect(store['ok-key']).toBeUndefined();

      act(() => {
        rerender({ id: 'ok-key', fired: true, open: true, isOk: true });
      });

      expect(store['ok-key']).toBe('1');
    });

    test('marks as seen immediately if isOk=true on mount', () => {
      setup({ id: 'ok-mount', fired: true, open: true, isOk: true });
      expect(store['ok-mount']).toBe('1');
    });

    test('isOk takes precedence over fired+open state', () => {
      const { rerender } = setup({ id: 'ok-priority', fired: true, open: true, isOk: false });

      act(() => {
        rerender({ id: 'ok-priority', fired: true, open: true, isOk: true });
      });

      // Marked seen via isOk, not via fired+!open
      expect(store['ok-priority']).toBe('1');
    });
  });

  // ─── already seen → skip ─────────────────────────────────────────────────────

  describe('already seen skips all effects', () => {
    test('does not re-mark seen when hasSeen() is already true', () => {
      store['already-seen'] = '1';
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

      setup({ id: 'already-seen', fired: true, open: false });

      // setItem may be called when marking seen, but since hasSeen() is true, the effect returns early
      // hasSeen() returning true means localStorage.getItem returns '1', no setItem for this key again
      expect(setItemSpy).not.toHaveBeenCalledWith('already-seen', '1');
    });
  });

  // ─── returned API ────────────────────────────────────────────────────────────

  describe('returned API', () => {
    test('returns hasSeen, markSeen, and clear functions', () => {
      const { result } = setup({ id: 'api-check', fired: false, open: false });
      expect(typeof result.current.hasSeen).toBe('function');
      expect(typeof result.current.markSeen).toBe('function');
      expect(typeof result.current.clear).toBe('function');
    });

    test('markSeen sets hasSeen() to true', () => {
      const { result } = setup({ id: 'manual-mark', fired: false, open: false });
      expect(result.current.hasSeen()).toBe(false);

      act(() => result.current.markSeen());

      expect(result.current.hasSeen()).toBe(true);
    });

    test('clear removes persistence so hasSeen() returns false', () => {
      store['clearable'] = '1';
      const { result } = setup({ id: 'clearable', fired: false, open: false });
      expect(result.current.hasSeen()).toBe(true);

      act(() => result.current.clear());

      expect(result.current.hasSeen()).toBe(false);
    });
  });

  // ─── dep changes trigger re-run ───────────────────────────────────────────────

  describe('dep changes trigger re-run', () => {
    test('marks seen when fired changes from false to true with open=false', () => {
      const { rerender } = setup({ id: 'fire-change', fired: false, open: false });
      expect(store['fire-change']).toBeUndefined();

      act(() => {
        rerender({ id: 'fire-change', fired: true, open: false });
      });

      expect(store['fire-change']).toBe('1');
    });

    test('does not mark seen when open is still true after fired changes', () => {
      const { rerender } = setup({ id: 'still-open', fired: false, open: false });

      act(() => {
        rerender({ id: 'still-open', fired: true, open: true });
      });

      expect(store['still-open']).toBeUndefined();
    });
  });

  // ─── Edge cases ───────────────────────────────────────────────────────────────

  describe('edge cases', () => {
    test('handles undefined isOk without throwing', () => {
      expect(() =>
        setup({ id: 'no-isok', fired: false, open: false, isOk: undefined })
      ).not.toThrow();
    });

    test('handles localStorage.getItem error gracefully (hasSeen returns false)', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
        throw new Error('storage error');
      });
      const { result } = setup({ id: 'throws', fired: false, open: false });
      expect(result.current.hasSeen()).toBe(false);
    });
  });
});

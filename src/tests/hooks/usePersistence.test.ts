import { describe, test, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { usePersistence } from '../../hooks/usePersistence';

describe('usePersistence', () => {
  let storageGetSpy: ReturnType<typeof vi.spyOn>;
  let storageSetSpy: ReturnType<typeof vi.spyOn>;
  let storageRemoveSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    storageGetSpy = vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    storageSetSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});
    storageRemoveSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {});
  });

  const setup = (key = 'test-key') => renderHook(() => usePersistence(key));

  // ─── hasSeen ─────────────────────────────────────────────────────────────────

  describe('hasSeen', () => {
    test('returns false when key is not set in localStorage', () => {
      const { result } = setup('my-key');
      storageGetSpy.mockReturnValueOnce(null);
      expect(result.current.hasSeen()).toBe(false);
      expect(storageGetSpy).toHaveBeenCalledWith('my-key');
    });

    test('returns true when localStorage value is "1"', () => {
      const { result } = setup('seen-key');
      storageGetSpy.mockReturnValueOnce('1');
      expect(result.current.hasSeen()).toBe(true);
      expect(storageGetSpy).toHaveBeenCalledWith('seen-key');
    });

    test('returns false when localStorage throws', () => {
      const { result } = setup('error-key');
      storageGetSpy.mockImplementationOnce(() => {
        throw new Error('localStorage failure');
      });
      expect(result.current.hasSeen()).toBe(false);
    });
  });

  // ─── markSeen ────────────────────────────────────────────────────────────────

  describe('markSeen', () => {
    test('sets localStorage to "1" for the key', () => {
      const { result } = setup('mark-key');
      act(() => {
        result.current.markSeen();
      });
      expect(storageSetSpy).toHaveBeenCalledWith('mark-key', '1');
    });

    test('throws a user-friendly error when localStorage.setItem fails', () => {
      const { result } = setup('mark-fail');
      storageSetSpy.mockImplementationOnce(() => {
        throw new Error('setItem fail');
      });
      expect(() => result.current.markSeen()).toThrow('Could not set item please refresh');
    });
  });

  // ─── clear ───────────────────────────────────────────────────────────────────

  describe('clear', () => {
    test('removes the key from localStorage', () => {
      const { result } = setup('clear-key');
      act(() => {
        result.current.clear();
      });
      expect(storageRemoveSpy).toHaveBeenCalledWith('clear-key');
    });

    test('throws a user-friendly error when localStorage.removeItem fails', () => {
      const { result } = setup('clear-fail');
      storageRemoveSpy.mockImplementationOnce(() => {
        throw new Error('removeItem fail');
      });
      expect(() => result.current.clear()).toThrow('Could not clear local storage');
    });
  });

  // ─── Callback stability ───────────────────────────────────────────────────────

  describe('callback stability', () => {
    test('hasSeen, markSeen, and clear do not change identity between renders', () => {
      const { result, rerender } = setup('stable');

      const { hasSeen, markSeen, clear } = result.current;

      rerender();

      expect(result.current.hasSeen).toBe(hasSeen);
      expect(result.current.markSeen).toBe(markSeen);
      expect(result.current.clear).toBe(clear);
    });
  });
});

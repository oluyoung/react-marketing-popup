import { renderHook, act } from '@testing-library/react';
import { describe, test, expect } from 'vitest';
import { useAnimatePresence } from '../../hooks/useAnimatePresence';

describe('useAnimatePresence', () => {
  // ─── Initial state ────────────────────────────────────────────────────────────

  describe('initial state', () => {
    test('isMounted=false and animationClass="" when open=false', () => {
      const { result } = renderHook(() =>
        useAnimatePresence({ open: false, animationIn: 'fadeIn', animationOut: 'fadeOut' })
      );
      expect(result.current.isMounted).toBe(false);
      expect(result.current.animationClass).toBe('');
    });

    test('isMounted=true and animationClass=animationIn when open=true', () => {
      const { result } = renderHook(() =>
        useAnimatePresence({ open: true, animationIn: 'slideIn', animationOut: 'slideOut' })
      );
      expect(result.current.isMounted).toBe(true);
      expect(result.current.animationClass).toBe('slideIn');
    });

    test('exposes a handleAnimationEnd function', () => {
      const { result } = renderHook(() =>
        useAnimatePresence({ open: false, animationIn: 'fadeIn', animationOut: 'fadeOut' })
      );
      expect(typeof result.current.handleAnimationEnd).toBe('function');
    });
  });

  // ─── Opening (false → true) ───────────────────────────────────────────────────

  describe('opening (open false → true)', () => {
    test('mounts and applies animationIn when open switches to true', () => {
      const { result, rerender } = renderHook(
        (props: { open: boolean }) =>
          useAnimatePresence({ ...props, animationIn: 'fadeIn', animationOut: 'fadeOut' }),
        { initialProps: { open: false } }
      );

      expect(result.current.isMounted).toBe(false);
      expect(result.current.animationClass).toBe('');

      rerender({ open: true });

      expect(result.current.isMounted).toBe(true);
      expect(result.current.animationClass).toBe('fadeIn');
    });
  });

  // ─── Closing (true → false) ───────────────────────────────────────────────────

  describe('closing (open true → false)', () => {
    test('applies animationOut and stays mounted until animation ends', () => {
      const { result, rerender } = renderHook(
        (props: { open: boolean }) =>
          useAnimatePresence({ ...props, animationIn: 'fadeIn', animationOut: 'fadeOut' }),
        { initialProps: { open: true } }
      );

      expect(result.current.isMounted).toBe(true);
      expect(result.current.animationClass).toBe('fadeIn');

      rerender({ open: false });

      expect(result.current.animationClass).toBe('fadeOut');
      expect(result.current.isMounted).toBe(true); // stays mounted until animation ends
    });
  });

  // ─── handleAnimationEnd ───────────────────────────────────────────────────────

  describe('handleAnimationEnd', () => {
    test('unmounts when open=false and animation ends', () => {
      const { result, rerender } = renderHook(
        (props: { open: boolean }) =>
          useAnimatePresence({ ...props, animationIn: 'fadeIn', animationOut: 'fadeOut' }),
        { initialProps: { open: true } }
      );

      rerender({ open: false });
      expect(result.current.isMounted).toBe(true);

      act(() => {
        result.current.handleAnimationEnd();
      });

      expect(result.current.isMounted).toBe(false);
    });

    test('does not unmount when open=true and animation ends', () => {
      const { result } = renderHook(() =>
        useAnimatePresence({ open: true, animationIn: 'fadeIn', animationOut: 'fadeOut' })
      );

      act(() => {
        result.current.handleAnimationEnd();
      });

      expect(result.current.isMounted).toBe(true);
    });
  });
});

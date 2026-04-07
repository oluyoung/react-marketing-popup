import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, act } from '@testing-library/react';
import React from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

// ─── Test component helpers ───────────────────────────────────────────────────

function FocusTrapContainer({
  active,
  children,
}: {
  active: boolean;
  children?: React.ReactNode;
}) {
  const ref = useFocusTrap<HTMLDivElement>(active);
  return React.createElement('div', { ref, tabIndex: -1, 'data-testid': 'container' }, children);
}

const pressTab = (shiftKey = false) => {
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true })
  );
};

const pressKey = (key: string) => {
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true })
  );
};

describe('useFocusTrap', () => {
  let addEventListenerSpy: ReturnType<typeof vi.spyOn>;
  let removeEventListenerSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    addEventListenerSpy = vi.spyOn(document, 'addEventListener');
    removeEventListenerSpy = vi.spyOn(document, 'removeEventListener');
  });

  afterEach(() => {
    vi.clearAllMocks();
    document.body.innerHTML = '';
  });

  // ─── Setup ───────────────────────────────────────────────────────────────────

  describe('setup', () => {
    test('returns a ref object', () => {
      const refCapture = { current: null as React.RefObject<HTMLDivElement> | null };

      function RefCapture({ active }: { active: boolean }) {
        const ref = useFocusTrap<HTMLDivElement>(active);
        refCapture.current = ref;
        return React.createElement('div', { ref, tabIndex: -1 });
      }

      render(React.createElement(RefCapture, { active: false }));
      expect(refCapture.current).toBeDefined();
      expect(Object.prototype.hasOwnProperty.call(refCapture.current, 'current')).toBe(true);
    });

    test('does not attach event listeners when active=false', () => {
      render(
        React.createElement(FocusTrapContainer, { active: false },
          React.createElement('button', null, 'btn')
        )
      );
      expect(addEventListenerSpy).not.toHaveBeenCalled();
    });
  });

  // ─── Initial focus ────────────────────────────────────────────────────────────

  describe('initial focus', () => {
    test('focuses first focusable element when active=true', () => {
      const { getByText } = render(
        React.createElement(FocusTrapContainer, { active: true },
          React.createElement('button', null, 'First'),
          React.createElement('button', null, 'Second')
        )
      );
      expect(document.activeElement).toBe(getByText('First'));
      expect(addEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
    });

    test('falls back to container focus when no focusable elements exist', () => {
      const { getByTestId } = render(
        React.createElement(FocusTrapContainer, { active: true })
      );
      expect(document.activeElement).toBe(getByTestId('container'));
    });
  });

  // ─── Keyboard navigation ──────────────────────────────────────────────────────

  describe('keyboard navigation', () => {
    test('shift+tab on first element wraps focus to last', () => {
      const { getByText } = render(
        React.createElement(FocusTrapContainer, { active: true },
          React.createElement('button', null, 'First'),
          React.createElement('button', null, 'Middle'),
          React.createElement('button', null, 'Last')
        )
      );

      const first = getByText('First');
      const last = getByText('Last');

      expect(document.activeElement).toBe(first);

      act(() => pressTab(true));

      expect(document.activeElement).toBe(last);
    });

    test('tab on last element wraps focus to first', () => {
      const { getByText } = render(
        React.createElement(FocusTrapContainer, { active: true },
          React.createElement('button', null, 'First'),
          React.createElement('button', null, 'Middle'),
          React.createElement('button', null, 'Last')
        )
      );

      const first = getByText('First');
      const last = getByText('Last');

      act(() => last.focus());
      expect(document.activeElement).toBe(last);

      act(() => pressTab(false));

      expect(document.activeElement).toBe(first);
    });

    test('escape key does not change focus', () => {
      const { getByText } = render(
        React.createElement(FocusTrapContainer, { active: true },
          React.createElement('button', null, 'Only')
        )
      );

      const btn = getByText('Only');
      expect(document.activeElement).toBe(btn);

      act(() => pressKey('Escape'));

      expect(document.activeElement).toBe(btn);
    });

    test('non-Tab key does not change focus', () => {
      const { getByText } = render(
        React.createElement(FocusTrapContainer, { active: true },
          React.createElement('button', null, 'Only')
        )
      );

      const btn = getByText('Only');
      expect(document.activeElement).toBe(btn);

      act(() => pressKey('Enter'));

      expect(document.activeElement).toBe(btn);
    });
  });

  // ─── Cleanup ─────────────────────────────────────────────────────────────────

  describe('cleanup', () => {
    test('restores previously focused element on unmount', () => {
      const prev = document.createElement('button');
      document.body.appendChild(prev);
      prev.focus();
      expect(document.activeElement).toBe(prev);

      const { getByText, unmount } = render(
        React.createElement(FocusTrapContainer, { active: true },
          React.createElement('button', null, 'Trap')
        )
      );

      expect(document.activeElement).toBe(getByText('Trap'));

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalled();
      expect(document.activeElement).toBe(prev);
    });

    test('removes event listener when active changes to false', () => {
      const { rerender } = render(
        React.createElement(FocusTrapContainer, { active: true },
          React.createElement('button', null, 'btn')
        )
      );

      expect(addEventListenerSpy).toHaveBeenCalledTimes(1);

      rerender(
        React.createElement(FocusTrapContainer, { active: false },
          React.createElement('button', null, 'btn')
        )
      );

      expect(removeEventListenerSpy).toHaveBeenCalledTimes(1);
    });
  });
});

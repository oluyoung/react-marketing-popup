import React, { useState } from 'react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { Popout } from '../../components/Popout/Popout';
import { useTimerTrigger } from '../../hooks/useTimerTrigger';
import { useScrollTrigger } from '../../hooks/useScrollTrigger';
import { useInactivityTrigger } from '../../hooks/useInactivityTrigger';
import { useExitTrigger } from '../../hooks/useExitTrigger';
import { useTriggerPersistence } from '../../hooks/useTriggerPersistence';

// ─── Inline test components ───────────────────────────────────────────────────

interface BaseProps {
  id: string;
  isOk?: boolean;
  closeOnOk?: boolean;
  children?: React.ReactNode;
}

const PopoutWithTimer: React.FC<BaseProps & { timerMs?: number }> = ({
  id, timerMs = 1000, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useTimerTrigger({ ms: timerMs, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Popout id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'timer content'}
    </Popout>
  );
};

const PopoutWithScroll: React.FC<BaseProps & { scrollPercent?: number }> = ({
  id, scrollPercent = 50, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useScrollTrigger({ percent: scrollPercent, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Popout id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'scroll content'}
    </Popout>
  );
};

const PopoutWithInactivity: React.FC<BaseProps & { inactivityMs?: number }> = ({
  id, inactivityMs = 500, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useInactivityTrigger({ ms: inactivityMs, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Popout id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'inactivity content'}
    </Popout>
  );
};

const PopoutWithExit: React.FC<BaseProps & { topZonePx?: number; delayMs?: number; once?: boolean }> = ({
  id, topZonePx = 50, delayMs = 0, once = true, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useExitTrigger({ topZonePx, delayMs, once, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Popout id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'exit content'}
    </Popout>
  );
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const triggerMouseExit = (y = 10) => {
  document.dispatchEvent(new MouseEvent('mouseout', { clientY: y, relatedTarget: null, bubbles: true }));
};

const setScrollPosition = (scrollTop: number, scrollHeight = 2000, clientHeight = 1000) => {
  Object.defineProperty(document.documentElement, 'scrollTop', { value: scrollTop, configurable: true });
  Object.defineProperty(document.documentElement, 'scrollHeight', { value: scrollHeight, configurable: true });
  Object.defineProperty(document.documentElement, 'clientHeight', { value: clientHeight, configurable: true });
};

// ─── Popout + useTimerTrigger ─────────────────────────────────────────────────

describe('Popout with useTimerTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    document.body.style.overflow = '';
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    document.body.style.overflow = '';
  });

  test('does not open before timer fires', () => {
    render(<PopoutWithTimer id="pt-1" timerMs={1000} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens after timer fires when not yet seen', async () => {
    render(<PopoutWithTimer id="pt-2" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('pt-seen', '1');
    render(<PopoutWithTimer id="pt-seen" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('stays open when isOk=true but closeOnOk=false', async () => {
    const { rerender } = render(<PopoutWithTimer id="pt-no-close" timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });

    await act(async () => {
      rerender(<PopoutWithTimer id="pt-no-close" timerMs={500} isOk={true} closeOnOk={false} />);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('timer with ms=0 never opens', async () => {
    render(<PopoutWithTimer id="pt-zero-ms" timerMs={0} />);
    await act(async () => { vi.advanceTimersByTime(5000); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('user can close via close button', async () => {
    render(<PopoutWithTimer id="pt-close" timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    const content = screen.getByRole('dialog').firstElementChild!;
    fireEvent.animationEnd(content);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('overlay click closes popout when closeOnOverlay=true (default)', async () => {
    render(
      <PopoutWithTimer id="pt-overlay" timerMs={500}>
        <span>overlay test</span>
      </PopoutWithTimer>
    );
    await act(async () => { vi.advanceTimersByTime(500); });
    const overlay = screen.getByRole('dialog');
    // mouseDown on the overlay itself (target === currentTarget) triggers close
    fireEvent.mouseDown(overlay);
    // fire animationEnd on content to complete the exit animation and unmount
    const content = screen.getByRole('dialog').firstElementChild!;
    fireEvent.animationEnd(content);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('scroll is locked while popout is open when lockScroll=true', async () => {
    render(
      <Popout id="pt-direct-lock" open={true} onOpenChange={vi.fn()} lockScroll={true}>
        <span>direct scroll lock</span>
      </Popout>
    );
    expect(document.body.style.overflow).toBe('hidden');
  });

  // ─── Stress: rapid re-renders ───────────────────────────────────────────────

  test('stress: 25 rapid re-renders before and after timer fires', async () => {
    const { rerender } = render(<PopoutWithTimer id="pt-stress" timerMs={1000} />);
    for (let i = 0; i < 15; i++) {
      rerender(<PopoutWithTimer id="pt-stress" timerMs={1000} />);
    }
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    for (let i = 0; i < 10; i++) {
      rerender(<PopoutWithTimer id="pt-stress" timerMs={1000} />);
    }
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ─── Popout + useScrollTrigger ────────────────────────────────────────────────

describe('Popout with useScrollTrigger', () => {
  beforeEach(() => {
    localStorage.clear();
    setScrollPosition(0);
  });

  afterEach(() => {
    localStorage.clear();
    setScrollPosition(0);
  });

  test('does not open before scroll threshold', () => {
    render(<PopoutWithScroll id="ps-1" scrollPercent={50} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens on scroll when not yet seen', async () => {
    render(<PopoutWithScroll id="ps-2" scrollPercent={50} />);
    await act(async () => {
      setScrollPosition(500, 2000, 1000);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('ps-seen', '1');
    render(<PopoutWithScroll id="ps-seen" scrollPercent={50} />);
    await act(async () => {
      setScrollPosition(500, 2000, 1000);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens immediately when scrolled past threshold on mount', async () => {
    setScrollPosition(600, 2000, 1000); // 60% on initial render
    await act(async () => {
      render(<PopoutWithScroll id="ps-mount" scrollPercent={50} />);
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('stress: many scroll events only open once', async () => {
    render(<PopoutWithScroll id="ps-stress" scrollPercent={40} />);
    await act(async () => {
      setScrollPosition(500, 2000, 1000);
      for (let i = 0; i < 50; i++) {
        window.dispatchEvent(new Event('scroll'));
      }
    });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
});

// ─── Popout + useInactivityTrigger ───────────────────────────────────────────

describe('Popout with useInactivityTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before inactivity period', () => {
    render(<PopoutWithInactivity id="pi-1" inactivityMs={500} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens after inactivity period when not yet seen', async () => {
    render(<PopoutWithInactivity id="pi-2" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('pi-seen', '1');
    render(<PopoutWithInactivity id="pi-seen" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('resets timer on user activity', async () => {
    render(<PopoutWithInactivity id="pi-reset" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(300); });
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => {
      window.dispatchEvent(new MouseEvent('click'));
      vi.advanceTimersByTime(300);
    });
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => { vi.advanceTimersByTime(200); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('stress: many activity events then long inactivity', async () => {
    render(<PopoutWithInactivity id="pi-stress" inactivityMs={500} />);
    const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchmove', 'resize'];

    await act(async () => {
      for (let i = 0; i < 30; i++) {
        window.dispatchEvent(new Event(events[i % events.length]));
        vi.advanceTimersByTime(50);
      }
    });
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ─── Popout + useExitTrigger ──────────────────────────────────────────────────

describe('Popout with useExitTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before exit intent', () => {
    render(<PopoutWithExit id="pe-1" />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens when mouse exits top zone and not yet seen', async () => {
    render(<PopoutWithExit id="pe-2" topZonePx={50} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when exit is below top zone', async () => {
    render(<PopoutWithExit id="pe-zone" topZonePx={50} />);
    await act(async () => { triggerMouseExit(200); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not open when relatedTarget is present', async () => {
    render(<PopoutWithExit id="pe-related" />);
    await act(async () => {
      document.dispatchEvent(new MouseEvent('mouseout', {
        clientY: 10, relatedTarget: document.body, bubbles: true,
      }));
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('pe-seen', '1');
    render(<PopoutWithExit id="pe-seen" />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('fires after delay when delayMs is set', async () => {
    render(<PopoutWithExit id="pe-delay" delayMs={300} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(300); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('once=true: does not re-fire after first trigger', async () => {
    render(<PopoutWithExit id="pe-once" once={true} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    localStorage.setItem('pe-once', '1');
    render(<PopoutWithExit id="pe-once" once={true} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  test('user can close via close button', async () => {
    render(<PopoutWithExit id="pe-close" />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    const content = screen.getByRole('dialog').firstElementChild!;
    fireEvent.animationEnd(content);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('stress: 30 rapid exit events only open popout once', async () => {
    render(<PopoutWithExit id="pe-stress" once={false} />);
    await act(async () => {
      for (let i = 0; i < 30; i++) {
        triggerMouseExit(5);
      }
    });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
});

// ─── Cross-hook persistence stress tests ─────────────────────────────────────

describe('Popout persistence across trigger types', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    document.body.style.overflow = '';
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    document.body.style.overflow = '';
  });

  test('multiple instances with different IDs are independent', async () => {
    render(<PopoutWithTimer id="multi-a" timerMs={500} />);
    render(<PopoutWithTimer id="multi-b" timerMs={500} />);

    localStorage.setItem('multi-a', '1'); // only A seen

    await act(async () => { vi.advanceTimersByTime(500); });

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(1); // only B opens
  });

  test('timer and exit share persistence for the same id', async () => {
    const sharedId = 'popout-shared';

    render(<PopoutWithTimer id={sharedId} timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Simulate user has seen it
    localStorage.setItem(sharedId, '1');

    render(<PopoutWithExit id={sharedId} />);
    await act(async () => { triggerMouseExit(10); });

    // Only the original timer-opened dialog should be present
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  test('localStorage failure is handled gracefully', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
      throw new Error('storage unavailable');
    });

    render(<PopoutWithTimer id="popout-storage-fail" timerMs={200} />);
    await act(async () => { vi.advanceTimersByTime(200); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    vi.restoreAllMocks();
  });

  test('stress: timer + exit all triggering in sequence for different ids', async () => {
    render(<PopoutWithTimer id="seq-timer" timerMs={500} />);
    render(<PopoutWithExit id="seq-exit" />);

    await act(async () => { vi.advanceTimersByTime(500); });
    await act(async () => { triggerMouseExit(10); });

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs.length).toBeGreaterThanOrEqual(2);
  });
});

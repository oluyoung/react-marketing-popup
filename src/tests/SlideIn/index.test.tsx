import React, { useState } from 'react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { SlideIn } from '../../components/SlideIn/SlideIn';
import { useTimerTrigger } from '../../hooks/useTimerTrigger';
import { useScrollTrigger } from '../../hooks/useScrollTrigger';
import { useInactivityTrigger } from '../../hooks/useInactivityTrigger';
import { useExitTrigger } from '../../hooks/useExitTrigger';
import { useTriggerPersistence } from '../../hooks/useTriggerPersistence';

// ─── Inline test components ───────────────────────────────────────────────────

interface BaseProps {
  id: string;
  isOk?: boolean;
  children?: React.ReactNode;
}

const SlideInWithTimer: React.FC<BaseProps & { timerMs?: number }> = ({
  id, timerMs = 1000, isOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useTimerTrigger({ ms: timerMs, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return <SlideIn id={id} open={open && !hasSeen()} onOpenChange={setOpen}>{children ?? 'timer content'}</SlideIn>;
};

const SlideInWithScroll: React.FC<BaseProps & { scrollPercent?: number }> = ({
  id, scrollPercent = 50, isOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useScrollTrigger({ percent: scrollPercent, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return <SlideIn id={id} open={open && !hasSeen()} onOpenChange={setOpen}>{children ?? 'scroll content'}</SlideIn>;
};

const SlideInWithInactivity: React.FC<BaseProps & { inactivityMs?: number }> = ({
  id, inactivityMs = 500, isOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useInactivityTrigger({ ms: inactivityMs, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return <SlideIn id={id} open={open && !hasSeen()} onOpenChange={setOpen}>{children ?? 'inactivity content'}</SlideIn>;
};

const SlideInWithExit: React.FC<BaseProps & { topZonePx?: number; delayMs?: number; once?: boolean }> = ({
  id, topZonePx = 50, delayMs = 0, once = true, isOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useExitTrigger({ topZonePx, delayMs, once, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return <SlideIn id={id} open={open && !hasSeen()} onOpenChange={setOpen}>{children ?? 'exit content'}</SlideIn>;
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

// ─── SlideIn + useTimerTrigger ────────────────────────────────────────────────

describe('SlideIn with useTimerTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before timer fires', () => {
    render(<SlideInWithTimer id="timer-1" timerMs={1000} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens after timer fires when not previously seen', async () => {
    render(<SlideInWithTimer id="timer-2" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen (hasSeen=true)', async () => {
    localStorage.setItem('timer-seen', '1');
    render(<SlideInWithTimer id="timer-seen" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not open again after close when already marked seen', async () => {
    render(<SlideInWithTimer id="timer-once" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // mark seen and confirm subsequent renders stay closed
    localStorage.setItem('timer-once', '1');

    const { rerender } = render(<SlideInWithTimer id="timer-once" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(2000); });
    rerender(<SlideInWithTimer id="timer-once" timerMs={1000} />);
    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(1); // only the first instance
  });

  test('timer with ms=0 never opens', async () => {
    render(<SlideInWithTimer id="timer-zero-ms" timerMs={0} />);
    await act(async () => { vi.advanceTimersByTime(5000); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('respects custom timerMs', async () => {
    render(<SlideInWithTimer id="timer-custom" timerMs={3000} />);
    await act(async () => { vi.advanceTimersByTime(2999); });
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('user can close dialog via close button', async () => {
    render(<SlideInWithTimer id="timer-close" timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.animationEnd(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  // ─── Stress: rapid re-renders ───────────────────────────────────────────────

  test('stress: survives 20 rapid re-renders before timer fires', async () => {
    const { rerender } = render(<SlideInWithTimer id="timer-stress" timerMs={1000} />);
    for (let i = 0; i < 20; i++) {
      rerender(<SlideInWithTimer id="timer-stress" timerMs={1000} />);
    }
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ─── SlideIn + useScrollTrigger ───────────────────────────────────────────────

describe('SlideIn with useScrollTrigger', () => {
  beforeEach(() => {
    localStorage.clear();
    setScrollPosition(0);
  });

  afterEach(() => {
    localStorage.clear();
    setScrollPosition(0);
  });

  test('does not open before scroll threshold is reached', () => {
    setScrollPosition(0, 2000, 1000); // 0%
    render(<SlideInWithScroll id="scroll-1" scrollPercent={50} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens when scroll threshold is reached and not yet seen', async () => {
    setScrollPosition(0, 2000, 1000); // 0%
    render(<SlideInWithScroll id="scroll-2" scrollPercent={50} />);
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => {
      setScrollPosition(500, 2000, 1000); // 50%
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('scroll-seen', '1');
    render(<SlideInWithScroll id="scroll-seen" scrollPercent={50} />);

    await act(async () => {
      setScrollPosition(500, 2000, 1000); // 50%
      window.dispatchEvent(new Event('scroll'));
    });

    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('stress: fires exactly once even with many scroll events', async () => {
    setScrollPosition(0, 2000, 1000);
    render(<SlideInWithScroll id="scroll-stress" scrollPercent={50} />);

    await act(async () => {
      setScrollPosition(600, 2000, 1000);
      for (let i = 0; i < 30; i++) {
        window.dispatchEvent(new Event('scroll'));
      }
    });

    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  test('opens immediately when already scrolled past threshold on mount', async () => {
    setScrollPosition(600, 2000, 1000); // 60% scroll on mount
    await act(async () => {
      render(<SlideInWithScroll id="scroll-mount" scrollPercent={50} />);
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ─── SlideIn + useInactivityTrigger ──────────────────────────────────────────

describe('SlideIn with useInactivityTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before inactivity period elapses', () => {
    render(<SlideInWithInactivity id="inact-1" inactivityMs={500} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens after inactivity period when not yet seen', async () => {
    render(<SlideInWithInactivity id="inact-2" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('inact-seen', '1');
    render(<SlideInWithInactivity id="inact-seen" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('resets timer when user activity occurs', async () => {
    render(<SlideInWithInactivity id="inact-reset" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(300); });
    expect(screen.queryByRole('dialog')).toBeNull();

    // User activity resets the timer
    await act(async () => {
      window.dispatchEvent(new MouseEvent('mousemove'));
      vi.advanceTimersByTime(300); // only 300ms since last activity
    });
    expect(screen.queryByRole('dialog')).toBeNull();

    // Full inactivity period passes
    await act(async () => { vi.advanceTimersByTime(200); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('stress: multiple activity events followed by inactivity', async () => {
    render(<SlideInWithInactivity id="inact-stress" inactivityMs={500} />);
    const events = ['mousemove', 'click', 'keydown', 'scroll', 'touchstart'];

    await act(async () => {
      for (const ev of events) {
        window.dispatchEvent(new Event(ev));
        vi.advanceTimersByTime(100);
      }
    });
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ─── SlideIn + useExitTrigger ─────────────────────────────────────────────────

describe('SlideIn with useExitTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before exit intent is detected', () => {
    render(<SlideInWithExit id="exit-1" />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens when mouse exits top zone and not yet seen', async () => {
    render(<SlideInWithExit id="exit-2" topZonePx={50} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when exit is outside top zone', async () => {
    render(<SlideInWithExit id="exit-zone" topZonePx={50} />);
    await act(async () => { triggerMouseExit(200); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not open when relatedTarget is present (hovering to child element)', async () => {
    render(<SlideInWithExit id="exit-related" />);
    await act(async () => {
      document.dispatchEvent(new MouseEvent('mouseout', {
        clientY: 10,
        relatedTarget: document.body,
        bubbles: true,
      }));
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('exit-seen', '1');
    render(<SlideInWithExit id="exit-seen" />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not fire a second time when once=true (default)', async () => {
    render(<SlideInWithExit id="exit-once" once={true} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Mark seen and confirm no second open
    localStorage.setItem('exit-once', '1');
    render(<SlideInWithExit id="exit-once" once={true} />);
    await act(async () => { triggerMouseExit(10); });
    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(1);
  });

  test('opens after delay when delayMs is set', async () => {
    render(<SlideInWithExit id="exit-delay" delayMs={300} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => { vi.advanceTimersByTime(300); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('respects custom topZonePx boundary', async () => {
    render(<SlideInWithExit id="exit-custom-zone" topZonePx={20} />);
    await act(async () => { triggerMouseExit(25); }); // above threshold — no fire
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => { triggerMouseExit(15); }); // below threshold — fires
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('stress: rapid exit events only open dialog once', async () => {
    render(<SlideInWithExit id="exit-stress" once={false} />);

    await act(async () => {
      for (let i = 0; i < 20; i++) {
        triggerMouseExit(5);
      }
    });

    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  test('user can close exit dialog via close button', async () => {
    render(<SlideInWithExit id="exit-close" />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.animationEnd(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

// ─── Cross-hook stress tests ──────────────────────────────────────────────────

describe('SlideIn persistence across trigger types', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('multiple instances with different IDs are independent', async () => {
    render(<SlideInWithTimer id="multi-a" timerMs={500} />);
    render(<SlideInWithTimer id="multi-b" timerMs={500} />);

    localStorage.setItem('multi-a', '1'); // only A is seen

    await act(async () => { vi.advanceTimersByTime(500); });

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(1); // only B opens
    expect(screen.getByText('timer content')).toBeInTheDocument();
  });

  test('same id across timer and exit trigger shares persistence', async () => {
    const sharedId = 'shared-persist';

    // Timer-triggered: fires and marks seen via isOk
    render(<SlideInWithTimer id={sharedId} timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    // Manually mark as seen (simulates user engagement)
    localStorage.setItem(sharedId, '1');

    // Exit-triggered: same ID → already seen → should NOT open
    render(<SlideInWithExit id={sharedId} />);
    await act(async () => { triggerMouseExit(10); });

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(1); // only the timer one remains
  });

  test('localStorage failure on getItem is handled gracefully (opens component)', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
      throw new Error('storage unavailable');
    });

    render(<SlideInWithTimer id="storage-fail" timerMs={200} />);
    await act(async () => { vi.advanceTimersByTime(200); });
    // hasSeen() catches the error and returns false → component opens
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    vi.restoreAllMocks();
  });
});

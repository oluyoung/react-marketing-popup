import React, { useState } from 'react';
import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { Banner } from '../../components/Banner/Banner';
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

const BannerWithTimer: React.FC<BaseProps & { timerMs?: number }> = ({
  id, timerMs = 1000, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useTimerTrigger({ ms: timerMs, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Banner id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'timer content'}
    </Banner>
  );
};

const BannerWithScroll: React.FC<BaseProps & { scrollPercent?: number }> = ({
  id, scrollPercent = 50, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useScrollTrigger({ percent: scrollPercent, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Banner id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'scroll content'}
    </Banner>
  );
};

const BannerWithInactivity: React.FC<BaseProps & { inactivityMs?: number }> = ({
  id, inactivityMs = 500, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useInactivityTrigger({ ms: inactivityMs, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Banner id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'inactivity content'}
    </Banner>
  );
};

const BannerWithExit: React.FC<BaseProps & { topZonePx?: number; delayMs?: number; once?: boolean }> = ({
  id, topZonePx = 50, delayMs = 0, once = true, isOk, closeOnOk, children,
}) => {
  const [open, setOpen] = useState(false);
  const [fired] = useExitTrigger({ topZonePx, delayMs, once, onOpenChange: setOpen });
  const { hasSeen } = useTriggerPersistence({ id, fired, open, isOk });
  return (
    <Banner id={id} open={open && !hasSeen()} onOpenChange={setOpen} isOk={isOk} closeOnOk={closeOnOk}>
      {children ?? 'exit content'}
    </Banner>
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

// ─── Banner + useTimerTrigger ─────────────────────────────────────────────────

describe('Banner with useTimerTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before timer fires', () => {
    render(<BannerWithTimer id="bt-1" timerMs={1000} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens after timer fires when not yet seen', async () => {
    render(<BannerWithTimer id="bt-2" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('bt-seen', '1');
    render(<BannerWithTimer id="bt-seen" timerMs={1000} />);
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('timer with ms=0 never opens', async () => {
    render(<BannerWithTimer id="bt-zero-ms" timerMs={0} />);
    await act(async () => { vi.advanceTimersByTime(5000); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('respects custom timerMs', async () => {
    render(<BannerWithTimer id="bt-custom" timerMs={3000} />);
    await act(async () => { vi.advanceTimersByTime(2999); });
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('auto-closes when isOk=true and closeOnOk=true', async () => {
    const { rerender } = render(<BannerWithTimer id="bt-ok" timerMs={500} isOk={false} closeOnOk={true} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await act(async () => {
      rerender(<BannerWithTimer id="bt-ok" timerMs={500} isOk={true} closeOnOk={true} />);
    });
    fireEvent.animationEnd(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('stays open when isOk=true but closeOnOk=false', async () => {
    const { rerender } = render(<BannerWithTimer id="bt-no-close" timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });

    await act(async () => {
      rerender(<BannerWithTimer id="bt-no-close" timerMs={500} isOk={true} closeOnOk={false} />);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('user can close via close button', async () => {
    render(<BannerWithTimer id="bt-close" timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.animationEnd(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('stress: rapid re-renders before timer fires', async () => {
    const { rerender } = render(<BannerWithTimer id="bt-stress" timerMs={1000} />);
    for (let i = 0; i < 20; i++) {
      rerender(<BannerWithTimer id="bt-stress" timerMs={1000} />);
    }
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ─── Banner + useScrollTrigger ────────────────────────────────────────────────

describe('Banner with useScrollTrigger', () => {
  beforeEach(() => {
    localStorage.clear();
    setScrollPosition(0);
  });

  afterEach(() => {
    localStorage.clear();
    setScrollPosition(0);
  });

  test('does not open before scroll threshold', () => {
    render(<BannerWithScroll id="bs-1" scrollPercent={50} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens on scroll when not yet seen', async () => {
    render(<BannerWithScroll id="bs-2" scrollPercent={50} />);
    await act(async () => {
      setScrollPosition(500, 2000, 1000);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('bs-seen', '1');
    render(<BannerWithScroll id="bs-seen" scrollPercent={50} />);
    await act(async () => {
      setScrollPosition(500, 2000, 1000);
      window.dispatchEvent(new Event('scroll'));
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens immediately when scrolled past threshold on mount', async () => {
    setScrollPosition(600, 2000, 1000);
    await act(async () => {
      render(<BannerWithScroll id="bs-mount" scrollPercent={50} />);
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('stress: many scroll events only open once', async () => {
    render(<BannerWithScroll id="bs-stress" scrollPercent={40} />);
    await act(async () => {
      setScrollPosition(500, 2000, 1000);
      for (let i = 0; i < 50; i++) {
        window.dispatchEvent(new Event('scroll'));
      }
    });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
});

// ─── Banner + useInactivityTrigger ───────────────────────────────────────────

describe('Banner with useInactivityTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before inactivity period', () => {
    render(<BannerWithInactivity id="bi-1" inactivityMs={500} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens after inactivity period when not yet seen', async () => {
    render(<BannerWithInactivity id="bi-2" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('bi-seen', '1');
    render(<BannerWithInactivity id="bi-seen" inactivityMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('resets timer on user activity', async () => {
    render(<BannerWithInactivity id="bi-reset" inactivityMs={500} />);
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
    render(<BannerWithInactivity id="bi-stress" inactivityMs={500} />);
    const events = ['mousemove', 'keydown', 'scroll', 'click', 'touchmove'];

    await act(async () => {
      for (let i = 0; i < 20; i++) {
        window.dispatchEvent(new Event(events[i % events.length]));
        vi.advanceTimersByTime(50);
      }
    });
    expect(screen.queryByRole('dialog')).toBeNull();

    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});

// ─── Banner + useExitTrigger ──────────────────────────────────────────────────

describe('Banner with useExitTrigger', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('does not open before exit intent', () => {
    render(<BannerWithExit id="be-1" />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('opens when mouse exits top zone and not yet seen', async () => {
    render(<BannerWithExit id="be-2" topZonePx={50} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not open when exit is below top zone', async () => {
    render(<BannerWithExit id="be-zone" topZonePx={50} />);
    await act(async () => { triggerMouseExit(200); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not open when relatedTarget is present', async () => {
    render(<BannerWithExit id="be-related" />);
    await act(async () => {
      document.dispatchEvent(new MouseEvent('mouseout', {
        clientY: 10, relatedTarget: document.body, bubbles: true,
      }));
    });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('does not open when already seen', async () => {
    localStorage.setItem('be-seen', '1');
    render(<BannerWithExit id="be-seen" />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('fires after delay when delayMs is set', async () => {
    render(<BannerWithExit id="be-delay" delayMs={300} />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.queryByRole('dialog')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(300); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('user can close via close button', async () => {
    render(<BannerWithExit id="be-close" />);
    await act(async () => { triggerMouseExit(10); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    fireEvent.animationEnd(screen.getByRole('dialog'));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  test('stress: many exit events only open once', async () => {
    render(<BannerWithExit id="be-stress" once={false} />);
    await act(async () => {
      for (let i = 0; i < 30; i++) {
        triggerMouseExit(5);
      }
    });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });
});

// ─── Cross-hook persistence stress tests ─────────────────────────────────────

describe('Banner persistence across trigger types', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  test('multiple instances with different IDs are independent', async () => {
    render(<BannerWithTimer id="bm-a" timerMs={500} />);
    render(<BannerWithTimer id="bm-b" timerMs={500} />);

    localStorage.setItem('bm-a', '1'); // only A seen

    await act(async () => { vi.advanceTimersByTime(500); });

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs).toHaveLength(1); // only B opens
    expect(screen.getByText('timer content')).toBeInTheDocument();
  });

  test('timer and exit share persistence for the same id', async () => {
    const sharedId = 'banner-shared';

    render(<BannerWithTimer id={sharedId} timerMs={500} />);
    await act(async () => { vi.advanceTimersByTime(500); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    localStorage.setItem(sharedId, '1');

    render(<BannerWithExit id={sharedId} />);
    await act(async () => { triggerMouseExit(10); });

    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  test('localStorage failure is handled gracefully', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
      throw new Error('storage unavailable');
    });

    render(<BannerWithTimer id="banner-storage-fail" timerMs={200} />);
    await act(async () => { vi.advanceTimersByTime(200); });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    vi.restoreAllMocks();
  });

  test('stress: timer + exit triggering in sequence for different ids', async () => {
    render(<BannerWithTimer id="seq-timer" timerMs={500} />);
    render(<BannerWithExit id="seq-exit" />);

    await act(async () => { vi.advanceTimersByTime(500); });
    await act(async () => { triggerMouseExit(10); });

    const dialogs = screen.getAllByRole('dialog');
    expect(dialogs.length).toBeGreaterThanOrEqual(2);
  });
});

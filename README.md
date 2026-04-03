# react-marketing-popups

[![NPM Version](https://img.shields.io/npm/v/react-marketing-popups.svg)](https://www.npmjs.com/package/react-marketing-popups)
[![NPM Downloads](https://img.shields.io/npm/dm/react-marketing-popups.svg)](https://www.npmjs.com/package/react-marketing-popups)
[![Bundle Size](https://img.shields.io/bundlephobia/minzip/react-marketing-popups.svg)](https://bundlephobia.com/package/react-marketing-popups)

A lightweight, framework-agnostic **React UX library** for high-converting popouts, banners, slide-ins, and timed/behaviour-based triggers.

Perfect for marketing teams, e-commerce flows, onboarding funnels, exit-intent modals, upsells, and announcements.

Demo site: https://oluyoung.github.io/marketing-popups

Storybook demo: https://oluyoung.github.io/react-marketing-popups

---

## Features

- **Popouts (Modal)**
- **Banners** (Full-width horizontal; full-height vertical)
- **SlideIn panels** (Left and right)
- **Persistence layer** (`localStorage`)
- **Trigger Hooks**
  - Timer
  - Scroll
  - Inactivity
  - Exit Intent

---

# Installation

```bash
npm install react-marketing-popups
# or
yarn add react-marketing-popups
```

---

# Styles

Components ship with built-in styles. Import the CSS that matches what you use.

### All components

```tsx
import 'react-marketing-popups/style.css';
```

### Per-component (recommended for tree-shaking)

Only load the CSS for the components you actually use:

```tsx
import 'react-marketing-popups/Banner/style.css';
import 'react-marketing-popups/Popout/style.css';
import 'react-marketing-popups/SlideIn/style.css';
```

Import these once at your app entry point (e.g. `main.tsx` or `_app.tsx`), before rendering any components.

### Overriding styles

Since you control where the CSS import sits in your own stylesheet cascade, you can override any style by placing your rules after the import:

```tsx
// main.tsx
import 'react-marketing-popups/Popout/style.css';
import './my-overrides.css'; // your rules win
```

All components also accept `className` props (`containerClassName`, `contentClassName`, etc.) for targeted overrides without touching global CSS.

---

# Quick Start

#### With persistence

```tsx
import { useEffect, useState } from "react";
import { Popout, useTimerTrigger, usePersistence } from "react-marketing-popups";

export default function Example() {
  const [open, setOpen] = useState(false);
  const [ok, setOk] = useState(false);
  const [fired] = useTimerTrigger();
  const { hasSeen, markSeen } = usePersistence('popout-test');

  useEffect(() => {
    if (fired && !hasSeen()) setOpen(true);
    if (ok) markSeen();
    if (fired && !open) markSeen();
  }, [fired, ok]);

  return (
    <Popout
      id="popout-test"
      open={open}
      onOpenChange={(val) => setOpen(val)}
    >
      <div style={{ padding: 20 }}>
        <h4>Special Offer: 10% Off Today Only!</h4>
        <button onClick={() => setOk(true)}>Claim offer</button>
      </div>
    </Popout>
  );
}
```

#### Without persistence

```tsx
import { useEffect, useState } from "react";
import { Popout, useTimerTrigger } from "react-marketing-popups";

export function Example() {
  const [open, setOpen] = useState(false);
  const [ok, setOk] = useState(false);
  const [fired] = useTimerTrigger();

  useEffect(() => {
    if (fired && !open) setOpen(true);
    if (ok) setOpen(false);
  }, [fired, ok]);

  return (
    <Popout
      id="popout-test"
      open={fired && open}
      onOpenChange={(val) => {
        setOpen(val)
      }}
    >
      <div style={{ padding: 20 }}>
        <h4>

        Special Offer: 10% Off Today Only!
        </h4>
        <button onClick={() => setOk(true)}>Claim offer</button>
      </div>
    </Popout>
  );
}
```

---

# Components Overview

The library includes **three components**:

1. **Popout** – modal centered on screen
2. **Banner** – full-width horizontal banner (top or bottom) or full-height vertical banner (left or right)
3. **SlideIn** – panel sliding in from left or right

**Banner**, **Popout** and **SlideIn** are core components — they are controlled manually via `open` / `onOpenChange`.

---

### Shared Props

All components share these props. *required

| Prop | Type | Description | Default |
| --- | --- | --- | --- |
| `id`* | `string` | Unique key for persistence tracking | |
| `open`* | `boolean` | Controls whether the component is visible | `false` |
| `onOpenChange`* | `(open: boolean) => void` | Called when open state changes | |
| `children`* | `ReactNode` | Content rendered inside the component | |
| `isOk` | `boolean` | Signals the user completed the desired action | `false` |
| `closeOnOk` | `boolean` | Close the component when `isOk` becomes true | `false` |
| `duration` | `number` | Animation duration in ms | `300` |
| `closeBtnClassname` | `string` | className for the close button | |

---

# 1. Popout (Modal)

### Import

```tsx
import { Popout } from "react-marketing-popups";
```

### Description

A smooth animated modal centered on screen. Controlled manually via `open` and `onOpenChange`.

### Example

```tsx
import { useState } from "react";
import { Popout } from "react-marketing-popups";

export default function Example() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)}>Open Popout</button>
      <Popout id="my-popout" open={open} onOpenChange={setOpen}>
        <div style={{ padding: 20 }}>
          <h4>Special Offer: 10% Off Today Only!</h4>
        </div>
      </Popout>
    </>
  );
}
```

### Props Table

| Prop | Type | Description | Default |
| --- | --- | --- | --- |
| `lockScroll` | `boolean` | Locks body scroll while open | `false` |
| `closeOnOverlay` | `boolean` | Close modal on overlay click | `true` |
| `overlayClassName` | `string` | className for the overlay element | |
| `contentClassName` | `string` | className for the content container | |
| `elemProps` | `{ overlayElProps?: HTMLAttributes<HTMLDivElement>, containerElProps?: HTMLAttributes<HTMLDivElement> }` | Props for overlay and container elements | |
| `animation` | `"fade"` \| `"zoom"` \| `"bounce"` | Animation effect | `"zoom"` |

---

# 2. Banner

Full-width horizontal or full-height vertical marketing banner.

### Import

```tsx
import { Banner } from "react-marketing-popups";
```

### Example

```tsx
<Banner id="my-banner" open={open} onOpenChange={setOpen} position="bottom">
  Free Shipping Ends Today!
</Banner>
```

### Props Table

| Prop | Type | Description | Default |
| --- | --- | --- | --- |
| `position` | `"top"` \| `"bottom"` \| `"left"` \| `"right"` | Banner placement | `"bottom"` |
| `animation` | `"fade"` \| `"slide"` \| `"bounce"` | Animation effect | `"slide"` |
| `containerClassName` | `string` | className for the root element | |
| `contentClassName` | `string` | className for the content container | |
| `elemProps` | `{ containerElProps?: HTMLAttributes<HTMLDivElement>, contentElProps?: HTMLAttributes<HTMLDivElement> }` | Props for root and content elements | |

---

# 3. SlideIn

A fixed panel that slides in from the left or right edge of the screen.

### Import

```tsx
import { SlideIn } from "react-marketing-popups";
```

### Example

```tsx
<SlideIn id="my-slidein" open={open} onOpenChange={setOpen} position="right">
  Check out our latest features!
</SlideIn>
```

### Props Table

| Prop | Type | Description | Default |
| --- | --- | --- | --- |
| `position` | `"left"` \| `"right"` | Slide direction | `"left"` |
| `animation` | `"fade"` \| `"slide"` \| `"bounce"` | Animation effect | `"slide"` |
| `wrapperClassName` | `string` | className for the root element | |
| `containerClassName` | `string` | className for the container element | |
| `contentClassName` | `string` | className for the content element | |
| `elemProps` | `{ wrapperElProps?: ComponentProps<'div'>, containerElProps?: HTMLAttributes<HTMLDivElement>, contentElProps?: HTMLAttributes<HTMLDivElement> }` | Props for wrapper, container, and content elements | |

---

# Hooks

Standalone hooks exported for building custom trigger flows.

---

## `useTimerTrigger(ms?, enabled?)`

Fires once after a delay.

| Arg | Type | Description | Default |
| --- | --- | --- | --- |
| `ms` | `number` | Delay before firing | `3000` |
| `enabled` | `boolean` | Whether the timer should run | `true` |

```tsx
import { useState } from "react";
import { Popout, useTimerTrigger, useFiredPersistence } from "react-marketing-popups";

export default function MyTimerPopout() {
  const [open, setOpen] = useState(false);
  const [fired] = useTimerTrigger(4000);
  useFiredPersistence({ id: "popout-timer", fired, open, onOpenChange: setOpen });

  return (
    <Popout id="popout-timer" open={open} onOpenChange={setOpen}>
      <div style={{ padding: 20 }}>
        <h4>Special Offer: 10% Off Today Only!</h4>
      </div>
    </Popout>
  );
}
```

---

## `useScrollTrigger(percent?)`

Fires when the user scrolls past a percentage of the page.

| Arg | Type | Description | Default |
| --- | --- | --- | --- |
| `percent` | `number` | Scroll depth threshold | `50` |

```tsx
import { useState } from "react";
import { Popout, useScrollTrigger, useFiredPersistence } from "react-marketing-popups";

export default function MyScrollPopout() {
  const [open, setOpen] = useState(false);
  const [fired] = useScrollTrigger(50);
  useFiredPersistence({ id: "popout-scroll", fired, open, onOpenChange: setOpen });

  return (
    <Popout id="popout-scroll" open={open} onOpenChange={setOpen}>
      <div style={{ padding: 20 }}>
        <h4>Enjoying the content? Subscribe for more.</h4>
      </div>
    </Popout>
  );
}
```

---

## `useInactivityTrigger(ms?)`

Fires after the user is inactive for a given duration.

| Arg | Type | Description | Default |
| --- | --- | --- | --- |
| `ms` | `number` | Inactivity duration before firing | `30000` |

```tsx
import { useState } from "react";
import { Popout, useInactivityTrigger, useFiredPersistence } from "react-marketing-popups";

export default function MyInactivityPopout() {
  const [open, setOpen] = useState(false);
  const [fired] = useInactivityTrigger(10000);
  useFiredPersistence({ id: "popout-inactivity", fired, open, onOpenChange: setOpen });

  return (
    <Popout id="popout-inactivity" open={open} onOpenChange={setOpen}>
      <div style={{ padding: 20 }}>
        <h4>Still there? Here's a bonus just for you.</h4>
      </div>
    </Popout>
  );
}
```

---

## `useExitIntentTrigger()`

Fires when the mouse moves toward the top edge of the viewport (exit intent).

```tsx
import { useState } from "react";
import { Popout, useExitIntentTrigger, useFiredPersistence } from "react-marketing-popups";

export default function MyExitPopout() {
  const [open, setOpen] = useState(false);
  const [fired] = useExitIntentTrigger();
  useFiredPersistence({ id: "popout-exit", fired, open, onOpenChange: setOpen });

  return (
    <Popout id="popout-exit" open={open} onOpenChange={setOpen}>
      <div style={{ padding: 20 }}>
        <h4>Wait — don't leave without your discount!</h4>
      </div>
    </Popout>
  );
}
```

---

## `useFiredPersistence({ id, fired, open, onOpenChange, isOk? })`

Combines trigger state with persistence in one hook — opens the component when `fired` and it hasn't been seen, then marks it as seen on close or when `isOk` is set.

| Prop | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique persistence key |
| `fired` | `boolean` | Trigger fired state from a trigger hook |
| `open` | `boolean` | Current open state |
| `onOpenChange` | `(value: boolean) => void` | Open state setter |
| `isOk` | `boolean` | Marks as seen when the user completes the desired action |

```tsx
const [fired] = useTimerTrigger(3000);
useFiredPersistence({ id: "my-popout", fired, open, onOpenChange: setOpen });
```

---

## `usePersistence(key)`

`localStorage`-backed helper for tracking whether a component has been seen.

| Arg | Type | Description |
| --- | --- | --- |
| `key` | `string` | Unique identifier |

### Returned API

| Method | Description |
| --- | --- |
| `hasSeen()` | Returns `true` if the key has been marked as seen |
| `markSeen()` | Marks the key as seen |
| `clear()` | Removes the key |

```tsx
const { hasSeen, markSeen, clear } = usePersistence("banner-offer");
```

---

# Storybook

Launch storybook locally with `npm run storybook`

# License

N/A

# Contributions

PRs, issues, feature requests, and improvements are welcome!

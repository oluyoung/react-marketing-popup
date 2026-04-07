import { useEffect, useState } from "react";

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function useTimerTrigger({
  ms = 3000,
  onOpenChange = (_value: boolean) => {},
}) {
  const [fired, setFired] = useState(false);

  useEffect(() => {
    if (fired || ms <= 0) return;

    const t = window.setTimeout(() => {
      setFired(true);
      onOpenChange(true);
    }, ms);

    return () => window.clearTimeout(t);
  }, [ms, fired, onOpenChange]);

  return [fired, setFired] as const;
}

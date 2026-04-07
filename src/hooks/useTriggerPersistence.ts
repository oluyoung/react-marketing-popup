import { useEffect } from "react";
import { usePersistence } from "./usePersistence";

type Props = {
  id: string;
  open: boolean;
  fired: boolean;
  isOk?: boolean;
}

export const useTriggerPersistence = ({ id, open, fired, isOk }: Props) => {
  const { hasSeen, markSeen, clear } = usePersistence(id);
  useEffect(() => {
    if (hasSeen()) return;
    if (isOk) {
      markSeen();
      return;
    }
    if (fired && !open) markSeen();
  }, [fired, hasSeen, isOk, markSeen, open]);
  return { hasSeen, markSeen, clear };
}
import { useState, useRef, useEffect } from "react";

export function useAnimatePresence({
  open,
  animationIn,
  animationOut
}: {
  open: boolean;
  animationIn: string;
  animationOut: string;
}) {
  const [isMounted, setIsMounted] = useState(open);
  const [animationClass, setAnimationClass] = useState(open ? animationIn : "");
  const prevOpenRef = useRef(open);

  useEffect(() => {
    if (open) {
      setIsMounted(true);
      setAnimationClass(animationIn);
    } else if (prevOpenRef.current !== open) {
      // Only play exit animation when transitioning from open → closed
      setAnimationClass(animationOut);
    }
    prevOpenRef.current = open;
  }, [open, animationIn, animationOut]);

  const handleAnimationEnd = () => {
    if (!open) {
      setIsMounted(false);
    }
  };

  return {
    isMounted,
    animationClass,
    handleAnimationEnd
  };
}

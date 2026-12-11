import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo } from "react-native";

export function useCountUp(target: number, durationMs = 700): number {
  const [value, setValue] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    const from = current.current;
    if (from === target) return;
    let frame = 0;
    let cancelled = false;

    const show = (next: number) => {
      current.current = next;
      setValue(next);
    };

    void AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        show(target);
        return;
      }
      const start = Date.now();
      const tick = () => {
        const t = Math.min(1, (Date.now() - start) / durationMs);
        const eased = 1 - (1 - t) ** 3;
        show(Math.round(from + (target - from) * eased));
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [target, durationMs]);

  return value;
}

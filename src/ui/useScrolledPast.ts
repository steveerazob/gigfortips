import { useRef, useState } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

export function useScrolledPast(threshold: number) {
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const next = event.nativeEvent.contentOffset.y > threshold;
    if (next !== scrolledRef.current) {
      scrolledRef.current = next;
      setScrolled(next);
    }
  }

  return { scrolled, onScroll };
}

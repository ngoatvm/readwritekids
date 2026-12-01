import { useCallback, useEffect, useRef } from 'react';

/** Returns a `later(fn, ms)` scheduler that cancels itself when the component unmounts. */
export function useLater() {
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return useCallback((fn: () => void, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(fn, ms);
  }, []);
}

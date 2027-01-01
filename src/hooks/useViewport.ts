import { useEffect, useState } from 'react';

/** Reactive viewport hook. Re-renders only when crossing the breakpoint. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = (e: MediaQueryListEvent) => setMatches(e.matches);
    setMatches(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** True on phones (<768px) — heavy chart animation / tall charts are toned down there. */
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
/** True on small phones (<420px) — extra-compact chart sizing. */
export const useIsSmallPhone = () => useMediaQuery('(max-width: 419px)');

/** Lock body scroll while a drawer/modal is open (prevents background scroll on phones). */
export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [locked]);
}

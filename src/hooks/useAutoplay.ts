import { useCallback, useEffect, useRef } from 'react';

/**
 * Advances a carousel every AUTOPLAY_MS. Skips while busy (e.g. mid-drag), while the tab is hidden,
 * and for a short hold after the visitor interacts. Returns poke(), to call on any manual interaction.
 * It also runs when the visitor's device asks for less motion: the caller then swaps or fades the
 * screens instead of sliding them.
 */
const AUTOPLAY_MS = 2000;
const HOLD_AFTER_INTERACTION_MS = 3000;
export const useAutoplay = (advance: () => void, busy: () => boolean) => {
  const holdUntil = useRef(0);
  const adv = useRef(advance);
  const isBusy = useRef(busy);
  useEffect(() => {
    adv.current = advance;
    isBusy.current = busy;
  });
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden || isBusy.current() || performance.now() < holdUntil.current) return;
      adv.current();
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, []);
  return useCallback(() => {
    holdUntil.current = performance.now() + HOLD_AFTER_INTERACTION_MS;
  }, []);
};

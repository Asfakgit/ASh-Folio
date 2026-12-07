import React, { useEffect } from 'react';
import styles from './TouchFX.module.css';

/**
 * Effects for touch screens, where there is no cursor and no hover:
 * - Tap ripple: an ice ring bursts out wherever the screen is touched.
 * - Scroll focus: any element marked [data-focus] gets [data-focused] while it crosses the middle of the
 *   screen, so the hover glow / spotlight styles play as you scroll instead of needing a mouse.
 */
const TouchFX: React.FC = () => {
  useEffect(() => {
    const touch = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (!touch) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.add('is-touch');

    // Tap ripple
    const layer = document.createElement('div');
    layer.className = styles.layer;
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    const onDown = (e: PointerEvent) => {
      if (reduced || e.pointerType === 'mouse') return;
      const r = document.createElement('span');
      r.className = styles.ripple;
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      layer.appendChild(r);
      r.addEventListener('animationend', () => r.remove(), { once: true });
      // Never let a burst of taps pile up
      while (layer.childElementCount > 6) layer.firstElementChild?.remove();
    };
    window.addEventListener('pointerdown', onDown, { passive: true });

    // Scroll focus
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) el.setAttribute('data-focused', '');
          else el.removeAttribute('data-focused');
        }),
      { rootMargin: '-42% 0px -42% 0px' },
    );
    const observed = new WeakSet<Element>();
    const scan = () =>
      document.querySelectorAll('[data-focus]').forEach((el) => {
        if (!observed.has(el)) {
          observed.add(el);
          io.observe(el);
        }
      });
    scan();
    // Pick up elements that mount later (e.g. after the loader)
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('pointerdown', onDown);
      layer.remove();
      io.disconnect();
      mo.disconnect();
      document.documentElement.classList.remove('is-touch');
    };
  }, []);

  return null;
};

export default TouchFX;

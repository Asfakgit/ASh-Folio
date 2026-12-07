import React, { useEffect, useRef } from 'react';
import styles from './Cursor.module.css';

/**
 * Magnetic blob cursor (mouse / trackpad only).
 * - Default: a gradient blob that trails the pointer and stretches with speed.
 * - Buttons & links: the blob wraps the element's shape and the element is pulled toward the pointer.
 * - [data-cursor="drag" | "view"]: the blob grows and shows that label.
 * - Text fields: the blob becomes a thin caret.
 */
const MAGNETIC = 'a, button, [role="button"], [role="tab"], label';
const TEXT = 'input, textarea, [contenteditable="true"]';
const LABELS: Record<string, string> = { drag: 'Drag', view: 'View' };

type Mode = 'default' | 'magnet' | 'label' | 'text';
const modeClass: Record<Mode, string> = {
  default: styles.isDefault,
  magnet: styles.isMagnet,
  label: styles.isLabel,
  text: styles.isText,
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Per-frame easing factor tuned for 60 fps, corrected for the real frame time so speed is the same at any frame rate. */
const ease = (k: number, dt: number) => 1 - Math.pow(1 - k, dt / 16.667);

const Cursor: React.FC = () => {
  const blobRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const blob = blobRef.current;
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!blob || !dot || !label) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.documentElement.classList.add('has-custom-cursor');

    const mouse = { x: -100, y: -100 };
    const pos = { x: -100, y: -100, w: 34, h: 34, r: 17 };
    let mode: Mode = 'default';
    let target: HTMLElement | null = null; // magnetic element under the pointer
    let pulled: HTMLElement | null = null; // element currently offset by the pull
    const pull = { x: 0, y: 0 };
    let pressed = false;
    let visible = false;
    let raf = 0;
    let last = performance.now();

    const setMode = (m: Mode, text = '') => {
      if (m !== mode) {
        blob.classList.remove(modeClass[mode]);
        blob.classList.add(modeClass[m]);
        mode = m;
      }
      label.textContent = text;
    };
    blob.classList.add(modeClass.default);

    const resolve = (el: Element | null) => {
      const node = el as HTMLElement | null;
      const field = node?.closest?.(TEXT);
      if (field) {
        target = null;
        return setMode('text');
      }
      const tagged = node?.closest?.('[data-cursor]') as HTMLElement | null;
      const magnetic = node?.closest?.(MAGNETIC) as HTMLElement | null;
      // A small button inside a labelled area (e.g. carousel arrows) still gets the magnet
      if (magnetic && (!tagged || tagged.contains(magnetic)) && magnetic !== tagged) {
        const r = magnetic.getBoundingClientRect();
        if (r.width < 320 && r.height < 140) {
          target = magnetic;
          return setMode('magnet');
        }
      }
      target = null;
      const kind = tagged?.dataset.cursor;
      if (kind && LABELS[kind]) return setMode('label', LABELS[kind]);
      if (magnetic) return setMode('label', LABELS.view); // large clickable cards
      setMode('default');
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visible) {
        visible = true;
        pos.x = mouse.x;
        pos.y = mouse.y;
        blob.style.opacity = '1';
        dot.style.opacity = '1';
      }
    };
    const onOver = (e: PointerEvent) => resolve(e.target as Element);
    const onDown = () => (pressed = true);
    const onUp = () => (pressed = false);
    const onLeave = () => {
      visible = false;
      blob.style.opacity = '0';
      dot.style.opacity = '0';
    };
    // Content can move under a still pointer (scrolling, opening a project)
    const onScroll = () => resolve(document.elementFromPoint(mouse.x, mouse.y));

    const tick = (now: number) => {
      const dt = Math.min(100, now - last);
      last = now;
      let tx = mouse.x;
      let ty = mouse.y;
      let tw = 34;
      let th = 34;
      let tr = 17;
      let px = 0;
      let py = 0;

      if (mode === 'magnet' && target?.isConnected) {
        const r = target.getBoundingClientRect();
        const cx = r.left + r.width / 2 - pull.x;
        const cy = r.top + r.height / 2 - pull.y;
        px = (mouse.x - cx) * 0.22;
        py = (mouse.y - cy) * 0.22;
        tx = cx + px * 1.25;
        ty = cy + py * 1.25;
        tw = r.width + 14;
        th = r.height + 14;
        tr = Math.min(parseFloat(getComputedStyle(target).borderTopLeftRadius) + 7 || 14, th / 2);
        if (pulled !== target) {
          if (pulled) pulled.style.translate = '';
          pulled = target;
        }
      } else if (mode === 'label') {
        tw = th = 86;
        tr = 43;
      } else if (mode === 'text') {
        tw = 3;
        th = 26;
        tr = 2;
      }

      // Pull the magnetic element (CSS `translate`, so it never fights the element's own transforms)
      const kPull = reduced ? 1 : ease(0.2, dt);
      pull.x = lerp(pull.x, reduced ? 0 : px, kPull);
      pull.y = lerp(pull.y, reduced ? 0 : py, kPull);
      if (pulled) {
        if (mode !== 'magnet' && Math.abs(pull.x) < 0.1 && Math.abs(pull.y) < 0.1) {
          pulled.style.translate = '';
          pulled = null;
        } else {
          pulled.style.translate = `${pull.x.toFixed(2)}px ${pull.y.toFixed(2)}px`;
        }
      }

      const follow = mode === 'magnet' ? 0.25 : 0.18;
      const vx = tx - pos.x;
      const vy = ty - pos.y;
      const kPos = reduced ? 1 : ease(follow, dt);
      const kSize = ease(0.22, dt);
      pos.x = lerp(pos.x, tx, kPos);
      pos.y = lerp(pos.y, ty, kPos);
      pos.w = lerp(pos.w, tw, kSize);
      pos.h = lerp(pos.h, th, kSize);
      pos.r = lerp(pos.r, tr, kSize);

      // Stretch along the direction of travel in the free modes
      let stretch = '';
      if (!reduced && (mode === 'default' || mode === 'label')) {
        const speed = Math.min(Math.hypot(vx, vy), 160);
        const s = speed / 160;
        const angle = Math.atan2(vy, vx);
        stretch = ` rotate(${angle}rad) scale(${1 + s * 0.45}, ${1 - s * 0.3}) rotate(${-angle}rad)`;
      }
      const press = pressed ? ' scale(0.85)' : '';
      blob.style.width = `${pos.w}px`;
      blob.style.height = `${pos.h}px`;
      blob.style.borderRadius = `${pos.r}px`;
      blob.style.transform = `translate3d(${pos.x - pos.w / 2}px, ${pos.y - pos.h / 2}px, 0)${stretch}${press}`;
      dot.style.transform = `translate3d(${mouse.x - 3}px, ${mouse.y - 3}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      if (pulled) pulled.style.translate = '';
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('scroll', onScroll, { capture: true });
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <>
      <div ref={blobRef} className={styles.blob} aria-hidden="true">
        <span ref={labelRef} className={styles.labelText} />
      </div>
      <div ref={dotRef} className={styles.dot} aria-hidden="true" />
    </>
  );
};

export default Cursor;

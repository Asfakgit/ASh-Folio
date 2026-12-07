import React, { useCallback, useEffect, useRef } from 'react';

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEFX$%&';

type Props = {
  text: string;
  /** 'view' decodes once when scrolled into view, 'hover' re-decodes on pointer enter, 'mount' runs immediately. */
  trigger?: 'view' | 'hover' | 'mount' | 'manual';
  /** Re-run when this value changes (for trigger 'manual'). */
  play?: unknown;
  duration?: number;
  delay?: number;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
};

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Text that "decodes" from random glyphs into the final string, left to right. */
const Scramble: React.FC<Props> = ({ text, trigger = 'view', play, duration = 900, delay = 0, className, as = 'span' }) => {
  const ref = useRef<HTMLElement>(null);
  const raf = useRef(0);

  const run = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    if (reduced()) {
      el.textContent = text;
      return;
    }
    const chars = [...text];
    const reveal = chars.map((_, i) => (i / chars.length) * duration * 0.7 + Math.random() * duration * 0.3);
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now + delay;
      const t = now - start;
      let out = '';
      let done = true;
      for (let i = 0; i < chars.length; i++) {
        const c = chars[i];
        if (c === ' ' || t >= reveal[i]) out += c;
        else {
          done = false;
          out += t < 0 ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
      }
      el.textContent = out;
      if (!done) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, duration, delay]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (trigger === 'mount' || trigger === 'manual') {
      run();
      return () => cancelAnimationFrame(raf.current);
    }
    if (trigger === 'view') {
      el.textContent = ' '.repeat(Math.min(text.length, 4));
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            run();
            io.disconnect();
          }
        },
        { rootMargin: '0px 0px -10% 0px' },
      );
      io.observe(el);
      return () => {
        io.disconnect();
        cancelAnimationFrame(raf.current);
      };
    }
    el.textContent = text;
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, trigger, play]);

  const Tag = as as React.ElementType;
  return (
    <Tag
      key={text}
      ref={ref}
      className={className}
      aria-label={text}
      onPointerEnter={trigger === 'hover' ? run : undefined}
      data-scramble
    >
      {text}
    </Tag>
  );
};

export default Scramble;

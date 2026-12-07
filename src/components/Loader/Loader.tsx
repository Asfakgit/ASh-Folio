import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import styles from './Loader.module.css';

type Props = { onComplete: () => void };

const words = [
  { text: 'THE', hl: false },
  { text: 'DEVELOPER', hl: true },
  { text: 'WHO', hl: false },
  { text: 'TURNS', hl: false },
  { text: 'IDEAS', hl: true },
  { text: 'INTO', hl: false },
  { text: 'SOFTWARE', hl: true },
];

const Loader: React.FC<Props> = ({ onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const counter = { v: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          document.body.classList.remove('is-loading');
          onComplete();
        },
      });

      tl.from(`.${styles.word}`, {
        yPercent: 120,
        opacity: 0,
        filter: 'blur(8px)',
        stagger: 0.07,
        duration: 0.8,
        ease: 'power3.out',
      })
        .to(
          counter,
          {
            v: 100,
            duration: reduced ? 0.3 : 2.1,
            ease: 'power2.inOut',
            onUpdate: () => setCount(Math.round(counter.v)),
          },
          0,
        )
        .to(`.${styles.bar}`, { scaleX: 1, duration: reduced ? 0.3 : 2.1, ease: 'power2.inOut' }, 0)
        .to(`.${styles.inner}`, { opacity: 0, y: -30, filter: 'blur(10px)', duration: 0.5, ease: 'power2.in' }, '+=0.15')
        .to(root, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.15');
    }, root);

    return () => ctx.revert();
  }, [onComplete]);

  return (
    <div className={styles.loader} ref={rootRef} aria-hidden="true">
      <div className={styles.inner}>
        <div className={styles.count}>
          {count}
          <span>%</span>
        </div>
        <p className={styles.tagline}>
          {words.map((w, i) => (
            <span key={i} className={styles.mask}>
              <span className={`${styles.word} ${w.hl ? styles.hl : ''}`}>{w.text}</span>
            </span>
          ))}
        </p>
        <div className={styles.track}>
          <div className={styles.bar} />
        </div>
        <div className={styles.brand}>
          ASHFAK<span>.</span>
        </div>
      </div>
    </div>
  );
};

export default Loader;

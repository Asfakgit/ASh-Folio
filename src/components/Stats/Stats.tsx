import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { stats } from '../../data/portfolio';
import styles from './Stats.module.css';

gsap.registerPlugin(ScrollTrigger);

const Stats: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.from(`.${styles.panel}`, {
        y: 80,
        rotateX: -25,
        opacity: 0,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 85%' },
      });
      el.querySelectorAll<HTMLElement>('[data-count]').forEach((node) => {
        const target = Number(node.dataset.count);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 2,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 80%' },
          onUpdate: () => {
            node.textContent = String(Math.round(obj.v)).padStart(target < 10 ? 2 : 1, '0');
          },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="stats" className={styles.stats} ref={ref}>
      <div className={`container ${styles.wrap}`}>
        <div className={`glass ${styles.panel}`}>
          {stats.map((s) => (
            <div key={s.label} className={styles.cell} data-focus>
              <div className={styles.value}>
                <span data-count={s.value}>00</span>
                <sup>{s.suffix || '•'}</sup>
              </div>
              <span className={styles.line} />
              <span className={styles.label}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;

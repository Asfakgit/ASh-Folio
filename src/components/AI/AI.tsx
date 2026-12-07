import React, { useEffect, useRef } from 'react';
import { Cpu } from 'lucide-react';
import { aiFeatures, aiPipeline, aiStats } from '../../data/portfolio';
import SectionHeading from '../SectionHeading/SectionHeading';
import styles from './AI.module.css';

const AI: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  // Reveal blocks as they scroll into view (CSS does the motion, so nothing can get stuck mid-animation)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = el.querySelectorAll('[data-ai-reveal]');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      items.forEach((n) => n.classList.add(styles.shown));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add(styles.shown);
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -10% 0px' },
    );
    items.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <section id="ai" className={styles.ai} ref={ref}>
      <div className="container">
        <SectionHeading eyebrow="On-Device Intelligence" title="AI & Automation" />
        <p className={styles.lead}>
          Private AI that runs on your own device, even offline.
        </p>

        <div className={styles.stats}>
          {aiStats.map((s, i) => (
            <div key={s.label} className={styles.stat} data-ai-reveal style={{ '--i': i } as React.CSSProperties}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <div className={styles.pipeline} data-ai-reveal>
          <p className={styles.label}>
            <Cpu size={14} /> Ash Trans · translation pipeline
          </p>
          <ol className={styles.steps}>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.pulse} />
            </span>
            {aiPipeline.map((p, i) => (
              <li key={p.step} className={styles.step} style={{ '--i': i } as React.CSSProperties}>
                <span className={styles.node}>{p.step}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.grid}>
          {aiFeatures.map((f, i) => (
            <article
              key={f.title}
              className={styles.card}
              onPointerMove={onMove}
              data-ai-reveal
              data-focus
              style={{ '--i': i % 3 } as React.CSSProperties}
            >
              <div className={styles.cardHead}>
                <span className={styles.kind}>{f.kind}</span>
                <span className={styles.project}>{f.project}</span>
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AI;

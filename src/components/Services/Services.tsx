import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { services } from '../../data/portfolio';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import SectionHeading from '../SectionHeading/SectionHeading';
import styles from './Services.module.css';

gsap.registerPlugin(ScrollTrigger);

const Services: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      // Phones: each row flips up on its own as it reaches the screen
      const small = window.matchMedia('(max-width: 640px)').matches;
      if (small) {
        gsap.utils.toArray<HTMLElement>(`.${styles.row}`).forEach((row) => {
          gsap.from(row, {
            y: 50,
            rotateX: -40,
            opacity: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: row, start: 'top 94%' },
          });
        });
      } else {
        gsap.from(`.${styles.row}`, {
          y: 50,
          rotateX: -30,
          opacity: 0,
          stagger: 0.09,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: `.${styles.list}`, start: 'top 82%' },
        });
      }
    }, el);
    return () => ctx.revert();
  }, []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  };

  return (
    <section id="services" className={styles.services} ref={ref}>
      <div className="container">
        <SectionHeading eyebrow="What I Do" title="Services" />
        <div className={styles.list}>
          {services.map((s, i) => {
            const isOpen = open === i;
            return (
              <div key={s.title} className={`${styles.row} ${isOpen ? styles.open : ''}`} onPointerMove={onMove} data-focus>
                <button className={styles.head} onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen}>
                  <span className={styles.num}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={styles.title}>
                    {s.title}
                    {s.tag && <em className={styles.tag}>{s.tag}</em>}
                  </span>
                  <span className={styles.icon}>
                    <Plus size={16} />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className={styles.bodyWrap}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className={styles.body}>
                        <p>{s.desc}</p>
                        <span className={styles.example}>
                          <small>Built</small>
                          {s.example}
                        </span>
                        <a
                          href="#contact"
                          className="btn btn--ghost"
                          onClick={(e) => (e.preventDefault(), scrollToTarget('#contact'))}
                        >
                          Start a project
                        </a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
        <p className={styles.note}>Pricing depends on your project. Let’s talk.</p>
      </div>
    </section>
  );
};

export default Services;

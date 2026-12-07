import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Scramble from '../Scramble/Scramble';
import styles from './SectionHeading.module.css';

gsap.registerPlugin(ScrollTrigger);

type Props = { eyebrow: string; title: string; align?: 'center' | 'left' };

const SectionHeading: React.FC<Props> = ({ eyebrow, title, align = 'center' }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } });
      tl.from(`.${styles.eyebrow}`, { y: 14, opacity: 0, duration: 0.6, ease: 'power3.out' })
        .from(
          `.${styles.char}`,
          {
            opacity: 0,
            y: 40,
            rotateX: -80,
            filter: 'blur(10px)',
            stagger: 0.035,
            duration: 0.8,
            ease: 'power3.out',
          },
          '-=0.4',
        )
        .from(`.${styles.bar}`, { scaleX: 0, duration: 0.7, ease: 'power3.out' }, '-=0.5')
        .fromTo(
          `.${styles.title}`,
          { textShadow: '-6px 0 rgba(165, 180, 252,0.7), 6px 0 rgba(125, 211, 252,0.7)' },
          { textShadow: '0 0 rgba(165, 180, 252,0), 0 0 rgba(125, 211, 252,0)', duration: 0.9, ease: 'power2.out' },
          '-=0.9',
        );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className={`${styles.heading} ${align === 'left' ? styles.left : ''}`}>
      <span className={styles.eyebrow} aria-label={eyebrow}>
        <Scramble text={eyebrow} trigger="view" duration={1100} delay={350} />
      </span>
      <h2 className={styles.title} aria-label={`${title}.`}>
        {title.split(' ').map((word, w, words) => (
          // Each word is unbreakable, so narrow screens wrap between words instead of mid-word
          <React.Fragment key={w}>
            <span className={styles.word}>
              {word.split('').map((c, i) => (
                <span key={i} className={styles.char} aria-hidden="true">
                  {c}
                </span>
              ))}
              {w === words.length - 1 && (
                <span className={`${styles.char} ${styles.dot}`} aria-hidden="true">
                  .
                </span>
              )}
            </span>
            {w < words.length - 1 && ' '}
          </React.Fragment>
        ))}
      </h2>
      <span className={styles.bar} />
    </div>
  );
};

export default SectionHeading;

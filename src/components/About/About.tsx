import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { about, profile } from '../../data/portfolio';
import SectionHeading from '../SectionHeading/SectionHeading';
import styles from './About.module.css';

gsap.registerPlugin(ScrollTrigger);

const About: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const swingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Phones show the frame first and the card below it, so the card animates when it reaches the screen
    const small = window.matchMedia('(max-width: 900px)').matches;
    const cardTrigger = small ? { trigger: `.${styles.card}`, start: 'top 85%' } : { trigger: el, start: 'top 70%' };
    const ctx = gsap.context(() => {
      gsap.from(`.${styles.card}`, {
        x: small ? 0 : -80,
        y: small ? 60 : 0,
        opacity: 0,
        filter: 'blur(12px)',
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: cardTrigger,
      });
      gsap.from(`.${styles.card} [data-item]`, {
        y: 20,
        opacity: 0,
        stagger: 0.05,
        duration: 0.6,
        ease: 'power3.out',
        scrollTrigger: small ? { ...cardTrigger, start: 'top 80%' } : { trigger: el, start: 'top 65%' },
      });
      // Frame drops in and settles on its string
      // (a shorter, faded drop on phones, so the frame never floats over the section above)
      gsap.from(`.${styles.hanger}`, {
        y: small ? -140 : -420,
        rotate: small ? 10 : 18,
        duration: 1.8,
        ease: 'elastic.out(1, 0.45)',
        scrollTrigger: small ? { trigger: `.${styles.hanger}`, start: 'top 85%' } : { trigger: el, start: 'top 70%' },
      });
      if (small) {
        gsap.from(`.${styles.hanger}`, {
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: `.${styles.hanger}`, start: 'top 85%' },
        });
      }
    }, el);
    return () => ctx.revert();
  }, []);

  // Nudge the frame with the pointer
  const onMove = (e: React.PointerEvent) => {
    if (!swingRef.current || e.pointerType !== 'mouse') return;
    const r = swingRef.current.getBoundingClientRect();
    const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
    gsap.to(swingRef.current, { rotate: nx * 8, duration: 0.8, ease: 'power3.out' });
  };
  const onLeave = () => {
    if (swingRef.current) gsap.to(swingRef.current, { rotate: 0, duration: 2, ease: 'elastic.out(1, 0.3)' });
  };

  return (
    <section id="about" className={styles.about} ref={ref}>
      <div className="container">
        <SectionHeading eyebrow="Engineer · Developer · Builder" title="About Me" align="left" />
        <div className={styles.layout}>
          <div className={`glass ${styles.card}`}>
            {about.paragraphs.map((p, i) => (
              <p key={i} className={i === 0 ? styles.lead : styles.text} data-item>
                {p}
              </p>
            ))}

            <h4 className={styles.sub} data-item>
              Technologies
            </h4>
            <div className={styles.chips}>
              {about.technologies.map((t) => (
                <span key={t} className="chip" data-item>
                  {t}
                </span>
              ))}
            </div>

            <h4 className={styles.sub} data-item>
              Areas of Focus
            </h4>
            <div className={styles.chips}>
              {about.focus.map((t) => (
                <span key={t} className="chip chip--muted" data-item>
                  {t}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.frameZone} onPointerMove={onMove} onPointerLeave={onLeave}>
            <div className={styles.hanger}>
              <div className={styles.swing} ref={swingRef}>
                <div className={styles.idle}>
                  <span className={styles.pin} />
                  <svg className={styles.string} viewBox="0 0 300 110" aria-hidden="true">
                    <path d="M150 6 L30 104" />
                    <path d="M150 6 L270 104" />
                  </svg>
                  <div className={styles.frame}>
                    <div className={styles.photoBox}>
                      <div className={styles.glow} />
                      <img src={profile.aboutPhoto} alt={`${profile.name} portrait`} loading="lazy" />
                    </div>
                    <div className={styles.plate}>
                      <strong>{profile.name.toUpperCase()}</strong>
                      <span>Full-Stack Developer</span>
                    </div>
                    <span className={styles.glare} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;

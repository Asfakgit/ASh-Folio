import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SiGithub } from 'react-icons/si';
import { ArrowUpRight, Briefcase, Rocket, Target, type LucideIcon } from 'lucide-react';
import { about, profile } from '../../data/portfolio';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import SectionHeading from '../SectionHeading/SectionHeading';
import styles from './About.module.css';

gsap.registerPlugin(ScrollTrigger);

// Icon names used in portfolio.ts → icons
const FACT_ICONS: Record<string, LucideIcon> = { role: Briefcase, focus: Target, build: Rocket };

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
        <SectionHeading eyebrow="Who I Am" title="About Me" align="left" />
        <div className={styles.layout}>
          <div className={`glass ${styles.card}`}>
            <span className={styles.cardEdge} aria-hidden="true" />

            <p className={styles.hello} data-item>
              Hello, I’m <strong>{about.fullName}</strong>
            </p>
            <p className={styles.lead} data-item>
              {about.intro}
            </p>
            {about.paragraphs.map((p) => (
              <p key={p} className={styles.text} data-item>
                {p}
              </p>
            ))}

            {/* Quick facts */}
            <ul className={styles.facts}>
              {about.facts.map((f) => {
                const Icon = FACT_ICONS[f.icon];
                return (
                  <li key={f.label} className={styles.fact} data-item>
                    <span className={styles.factIcon} aria-hidden="true">
                      <Icon size={18} strokeWidth={1.8} />
                    </span>
                    <span>
                      <span className={styles.factLabel}>{f.label}</span>
                      <span className={styles.factValue}>{f.value}</span>
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* Technologies, grouped */}
            <h4 className={styles.sub} data-item>
              Technologies I use
            </h4>
            <dl className={styles.stack}>
              {about.stack.map((g) => (
                <div key={g.group} className={styles.stackRow} data-item>
                  <dt>{g.group}</dt>
                  <dd>
                    {g.items.map((t) => (
                      <span key={t} className="chip chip--muted">
                        {t}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>

            <div className={styles.actions} data-item>
              <a
                href="#contact"
                className="btn btn--primary"
                onClick={(e) => (e.preventDefault(), scrollToTarget('#contact'))}
              >
                Get in touch <ArrowUpRight size={16} />
              </a>
              <a href={profile.github} className="btn btn--ghost" target="_blank" rel="noreferrer">
                <SiGithub size={16} /> GitHub
              </a>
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
                      <strong>{about.fullName}</strong>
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

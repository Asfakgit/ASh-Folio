import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { skills, techStack } from '../../data/portfolio';
import { TECH_ICONS } from '../../data/techIcons';
import SectionHeading from '../SectionHeading/SectionHeading';
import styles from './Skills.module.css';

gsap.registerPlugin(ScrollTrigger);

const maxProjects = Math.max(...skills.map((s) => s.projects));

const Skills: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // On phones everything is one column, so each card and each row of tiles gets its own trigger;
    // otherwise the lower ones would finish animating before they ever reach the screen.
    const small = window.matchMedia('(max-width: 720px)').matches;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(`.${styles.skillWrap}`).forEach((wrap, i) => {
        gsap.fromTo(
          wrap,
          { y: 40, opacity: 0, scale: 0.96, x: small ? (i % 2 ? 40 : -40) : 0 },
          {
            x: 0,
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.9,
            delay: small ? 0 : i * 0.07,
            ease: 'expo.out',
            clearProps: 'all',
            scrollTrigger: { trigger: small ? wrap : `.${styles.skills}`, start: small ? 'top 90%' : 'top 82%' },
          },
        );
        gsap.from(wrap.querySelector(`.${styles.meterFill}`), {
          scaleX: 0,
          duration: 1.4,
          delay: small ? 0.25 : i * 0.07,
          ease: 'power3.out',
          scrollTrigger: { trigger: small ? wrap : `.${styles.skills}`, start: small ? 'top 88%' : 'top 78%' },
        });
      });
      const tiles = gsap.utils.toArray<HTMLElement>(`.${styles.tileWrap}`);
      if (small) {
        gsap.set(tiles, { y: 60, rotateY: 50, opacity: 0 });
        ScrollTrigger.batch(tiles, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              y: 0,
              rotateY: 0,
              opacity: 1,
              stagger: { each: 0.06, from: 'center' },
              duration: 1,
              ease: 'expo.out',
              clearProps: 'all',
            }),
        });
      } else {
        gsap.fromTo(
          tiles,
          { y: 60, rotateY: 50, opacity: 0 },
          {
            y: 0,
            rotateY: 0,
            opacity: 1,
            stagger: { each: 0.04, from: 'center' },
            duration: 1,
            ease: 'expo.out',
            clearProps: 'all',
            scrollTrigger: { trigger: `.${styles.tiles}`, start: 'top 85%' },
          },
        );
      }
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="skills" className={styles.section} ref={ref}>
      <div className="container">
        <SectionHeading eyebrow="What I Work With" title="Technical Skills" />
        <div className={styles.skills}>
          {skills.map((s) => (
            <div key={s.title} className={styles.skillWrap}>
            <div className={styles.skill} data-focus>
              <div className={styles.skillTop}>
                <div>
                  <h3>{s.title}</h3>
                  <span className={styles.tools}>{s.tools}</span>
                </div>
                <span className={styles.badge}>
                  {s.projects} {s.projects === 1 ? 'project' : 'projects'}
                </span>
              </div>
              <div className={styles.meter}>
                <span className={styles.meterFill} style={{ width: `${(s.projects / maxProjects) * 100}%` }} />
              </div>
            </div>
            </div>
          ))}
        </div>

        <div className={styles.stackHead}>
          <SectionHeading eyebrow="Languages & Tools" title="My Tech Stack" />
        </div>
        <div className={styles.tiles}>
          {techStack.map((name) => {
            const { icon: Icon, color } = TECH_ICONS[name];
            return (
              <div key={name} className={styles.tileWrap}>
                <div className={styles.tile} data-focus style={{ '--c': color } as React.CSSProperties}>
                  <Icon className={styles.tileIcon} />
                  <span>{name}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;

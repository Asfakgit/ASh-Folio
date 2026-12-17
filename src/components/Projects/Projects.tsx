import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { caseStudies, projects, type Project } from '../../data/portfolio';
import { useAutoplay } from '../../hooks/useAutoplay';
import SectionHeading from '../SectionHeading/SectionHeading';
import ProjectView from './ProjectView';
import styles from './Projects.module.css';

gsap.registerPlugin(ScrollTrigger);

/** The screens on a card. They move on by themselves: the fan swaps places, the big phone swipes. */
const CardPhones: React.FC<{ shots: string[]; layout: 'wide' | 'tall'; paused: boolean }> = ({ shots, layout, paused }) => {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useRef(false);
  const [turn, setTurn] = useState(0);
  const n = shots.length;

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => (onScreen.current = e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useAutoplay(
    () => setTurn((t) => t + 1),
    () => paused || !onScreen.current,
  );

  /** 0 is the screen in front, 1 the one that just left it. */
  const place = (i: number) => (((turn - i) % n) + n) % n;
  const images = (className: (i: number) => string | undefined) =>
    shots.map((s, i) => <img key={s} src={s} alt="" loading="lazy" className={className(i)} />);

  return (
    <div className={styles.phones} ref={ref} aria-hidden="true">
      {layout === 'wide' ? (
        images((i) => styles[`phone${place(i)}`])
      ) : (
        <div className={`${styles.device} ${turn ? styles.moving : ''}`}>
          {images((i) => [styles.shown, styles.left][place(i)])}
        </div>
      )}
    </div>
  );
};

const Card: React.FC<{ project: Project; paused: boolean; onOpen: (el: HTMLElement) => void }> = ({ project, paused, onOpen }) => {
  const ref = useRef<HTMLDivElement>(null);
  const shots = caseStudies.find((c) => c.id === project.id)?.phones;

  const onMove = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    gsap.to(el, { rotateY: (x - 0.5) * 10, rotateX: (0.5 - y) * 10, duration: 0.5, ease: 'power3.out' });
  };

  const onLeave = () => {
    if (ref.current) gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1, 0.6)' });
  };

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (ref.current) onOpen(ref.current);
        }
      }}
      className={`${styles.card} ${project.layout ? styles[project.layout] : ''}`}
      style={{ '--accent': project.accent } as React.CSSProperties}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={() => ref.current && onOpen(ref.current)}
      data-project={project.id}
      data-focus
      aria-label={`Open ${project.name} details`}
    >
      <span className={styles.number} aria-hidden="true">
        {project.number}
      </span>
      <span className={styles.spot} aria-hidden="true" />

      <div className={styles.cardTop}>
        <div className={styles.logo}>
          <img src={project.logo} alt="" loading="lazy" />
        </div>
        <span className={`${styles.status} ${project.status === 'Live' ? styles.live : styles.dev}`}>
          <i /> {project.status}
        </span>
      </div>

      <div className={styles.cardBody}>
        <span className={styles.category}>{project.category}</span>
        <h3 className={styles.name}>{project.name}</h3>
        <p className={styles.summary}>{project.summary}</p>
      </div>

      {project.layout && shots && <CardPhones shots={shots} layout={project.layout} paused={paused} />}

      <div className={styles.cardFoot}>
        <div className={styles.tech}>
          {project.tech.slice(0, 3).map((t) => (
            <span key={t} className="chip chip--muted">
              {t}
            </span>
          ))}
        </div>
        <span className={styles.open}>
          <ArrowUpRight size={18} />
        </span>
      </div>
    </div>
  );
};

const Projects: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [origin, setOrigin] = useState<DOMRect | null>(null);

  const open = useCallback((id: string, el: HTMLElement) => {
    setOrigin(el.getBoundingClientRect());
    setOpenId(id);
  }, []);

  const getOrigin = useCallback((id: string) => {
    const el = ref.current?.querySelector<HTMLElement>(`[data-project="${id}"]`);
    return el ? el.getBoundingClientRect() : null;
  }, []);

  const onClosed = useCallback(() => {
    const id = openId;
    setOpenId(null);
    // Return focus to the card the visitor came back to
    if (id) ref.current?.querySelector<HTMLElement>(`[data-project="${id}"]`)?.focus({ preventScroll: true });
  }, [openId]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);
    // Desktop: cards fly in from deep space together and settle into the grid
    mm.add('(min-width: 641px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>(`.${styles.card}`);
      gsap.from(cards, {
        z: -900,
        x: (i: number) => (i % 2 === 0 ? -1 : 1) * gsap.utils.random(120, 360),
        y: () => gsap.utils.random(-200, 120),
        rotateY: (i: number) => (i % 2 === 0 ? 55 : -55),
        rotateX: () => gsap.utils.random(-25, 25),
        opacity: 0,
        filter: 'blur(14px)',
        duration: 1.5,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger: { trigger: `.${styles.grid}`, start: 'top 82%' },
      });
    });
    // Phones: one column, so each card rises out of the ice on its own as it reaches the screen
    mm.add('(max-width: 640px)', () => {
      gsap.utils.toArray<HTMLElement>(`.${styles.card}`).forEach((card, i) => {
        gsap.from(card, {
          y: 110,
          z: -160,
          rotateX: -32,
          rotateZ: i % 2 ? 2.5 : -2.5,
          scale: 0.9,
          opacity: 0,
          filter: 'blur(10px)',
          transformOrigin: '50% 100%',
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: card, start: 'top 92%' },
        });
        gsap.from(card.querySelectorAll(`.${styles.cardTop}, .${styles.cardBody} > *, .${styles.phones}, .${styles.cardFoot}`), {
          y: 24,
          opacity: 0,
          stagger: 0.07,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.25,
          scrollTrigger: { trigger: card, start: 'top 92%' },
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="projects" className={styles.projects} ref={ref}>
      <div className="container">
        <SectionHeading eyebrow="Featured Works" title="Projects" />
        <div className={styles.grid}>
          {projects.map((p) => (
            <Card key={p.id} project={p} paused={openId !== null} onOpen={(el) => open(p.id, el)} />
          ))}
        </div>
      </div>
      {openId && (
        <ProjectView projectId={openId} origin={origin} getOrigin={getOrigin} onNavigate={setOpenId} onClosed={onClosed} />
      )}
    </section>
  );
};

export default Projects;

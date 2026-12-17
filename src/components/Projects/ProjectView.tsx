import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Link2,
  BarChart3,
  MessageCircle,
  MoveHorizontal,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Users,
  Wallet,
  Zap,
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { caseStudies, projects, type CaseStudy, type Project } from '../../data/portfolio';
import { getLenis } from '../../hooks/useSmoothScroll';
import Scramble from '../Scramble/Scramble';
import styles from './ProjectView.module.css';

type Props = {
  projectId: string;
  /** Rectangle of the card that was clicked; the view grows out of it. */
  origin: DOMRect | null;
  getOrigin: (id: string) => DOMRect | null;
  onNavigate: (id: string) => void;
  onClosed: () => void;
};

const groupIcons: Record<CaseStudy['groups'][number]['icon'], React.ElementType> = {
  chat: MessageCircle,
  shield: ShieldCheck,
  chart: BarChart3,
  bolt: Zap,
  pos: ShoppingCart,
  recipe: ChefHat,
  team: Users,
  cloud: Cloud,
  link: Link2,
  controls: SlidersHorizontal,
  wallet: Wallet,
};

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const insetFrom = (r: DOMRect | null) => {
  if (!r) return 'inset(50% 50% 50% 50% round 24px)';
  const w = window.innerWidth;
  const h = window.innerHeight;
  return `inset(${Math.max(0, r.top)}px ${Math.max(0, w - r.right)}px ${Math.max(0, h - r.bottom)}px ${Math.max(0, r.left)}px round 24px)`;
};

/**
 * Two-finger horizontal trackpad swipe (or Shift + mouse wheel) over `ref`
 * calls onStep(+1 | -1) once per gesture. Vertical scrolling is left alone.
 */
const useWheelSwipe = (ref: React.RefObject<HTMLElement | null>, onStep: (dir: number) => void) => {
  const cb = useRef(onStep);
  useEffect(() => {
    cb.current = onStep;
  }, [onStep]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let acc = 0;
    let locked = false;
    let idle: number | undefined;
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault(); // keep the browser from treating it as back/forward
      // A gesture (including trackpad inertia) ends after a short pause
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        acc = 0;
        locked = false;
      }, 180);
      if (locked) return;
      acc += d;
      if (Math.abs(acc) > 40) {
        cb.current(Math.sign(acc));
        locked = true;
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      window.clearTimeout(idle);
    };
  }, [ref]);
};

/**
 * Advances a carousel every AUTOPLAY_MS. Skips while busy (e.g. mid-drag), while the tab is hidden,
 * and for a short hold after the visitor interacts. Returns poke(), to call on any manual interaction.
 */
const AUTOPLAY_MS = 1500;
const HOLD_AFTER_INTERACTION_MS = 3000;
const useAutoplay = (advance: () => void, busy: () => boolean) => {
  const holdUntil = useRef(0);
  const adv = useRef(advance);
  const isBusy = useRef(busy);
  useEffect(() => {
    adv.current = advance;
    isBusy.current = busy;
  });
  useEffect(() => {
    if (reduced()) return;
    const id = window.setInterval(() => {
      if (document.hidden || isBusy.current() || performance.now() < holdUntil.current) return;
      adv.current();
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, []);
  return useCallback(() => {
    holdUntil.current = performance.now() + HOLD_AFTER_INTERACTION_MS;
  }, []);
};

/** Did a pointer drag count as a swipe? Far enough, or a quick flick. */
const isSwipe = (dx: number, ms: number) => Math.abs(dx) >= 30 || (Math.abs(dx) > 10 && Math.abs(dx) / ms > 0.35);

/* ---------------- 3D phone ring ---------------- */
const PhoneRing: React.FC<{ shots: { src: string; caption: string }[]; name: string }> = ({ shots, name }) => {
  const ringRef = useRef<HTMLDivElement>(null);
  const rot = useRef({ v: 0 });
  const [active, setActive] = useState(0);
  const [itemW, setItemW] = useState(240);
  const n = shots.length;
  const step = 360 / n;
  const radius = Math.max(itemW * 1.15, (itemW / 2 + 46) / Math.tan(Math.PI / n));

  useEffect(() => {
    const onResize = () => setItemW(window.innerWidth < 640 ? 170 : 240);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const apply = useCallback(() => {
    if (ringRef.current) ringRef.current.style.transform = `translateZ(${-radius}px) rotateY(${rot.current.v}deg)`;
    const idx = ((Math.round(-rot.current.v / step) % n) + n) % n;
    setActive(idx);
  }, [radius, step, n]);

  useEffect(apply, [apply]);

  const goTo = useCallback(
    (target: number) => {
      gsap.to(rot.current, { v: target, duration: reduced() ? 0 : 1.1, ease: 'expo.out', onUpdate: apply });
    },
    [apply],
  );

  const shift = useCallback(
    (dir: number) => goTo(Math.round(rot.current.v / step) * step - dir * step),
    [goTo, step],
  );

  // Drag / swipe with mouse, pen or finger: the ring follows the pointer, and on
  // release a swipe moves at least one screen in its direction.
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; lastX: number; v: number; t: number } | null>(null);
  const poke = useAutoplay(
    () => shift(1),
    () => drag.current !== null,
  );
  const userShift = useCallback(
    (dir: number) => {
      poke();
      shift(dir);
    },
    [poke, shift],
  );
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    poke();
    gsap.killTweensOf(rot.current);
    drag.current = { x: e.clientX, lastX: e.clientX, v: rot.current.v, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    drag.current.lastX = e.clientX;
    rot.current.v = drag.current.v + (e.clientX - drag.current.x) * 0.32;
    apply();
  };
  const onUp = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    poke();
    const dx = d.lastX - d.x;
    const base = Math.round(d.v / step) * step;
    if (!isSwipe(dx, Math.max(1, performance.now() - d.t))) {
      goTo(base);
      return;
    }
    const steps = Math.max(1, Math.round(Math.abs(dx * 0.32) / step));
    goTo(base + Math.sign(dx) * steps * step);
  };

  useWheelSwipe(stageRef, userShift);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') userShift(-1);
    if (e.key === 'ArrowRight') userShift(1);
  };

  return (
    <div className={styles.ringBlock}>
      <div
        ref={stageRef}
        data-cursor="drag"
        className={styles.ringStage}
        style={{ '--w': `${itemW}px` } as React.CSSProperties}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${name} mobile screens. Use the left and right arrow keys to rotate.`}
      >
        <div className={styles.ring} ref={ringRef}>
          {shots.map((s, i) => (
            <figure
              key={s.src}
              className={`${styles.phone} ${i === active ? styles.phoneActive : ''}`}
              style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
              aria-hidden={i !== active}
            >
              <img src={s.src} alt={s.caption} draggable={false} loading="lazy" />
            </figure>
          ))}
        </div>
        <div className={styles.floor} aria-hidden="true" />
      </div>
      <div className={styles.ringHud}>
        <button className={styles.round} onClick={() => userShift(-1)} aria-label="Previous screen">
          <ChevronLeft size={18} />
        </button>
        <div className={styles.ringCaption} aria-live="polite">
          <span className="mono">
            {String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </span>
          <Scramble text={shots[active].caption} trigger="mount" duration={600} className={styles.captionText} />
        </div>
        <button className={styles.round} onClick={() => userShift(1)} aria-label="Next screen">
          <ChevronRight size={18} />
        </button>
      </div>
      <p className={styles.dragHint}>
        <MoveHorizontal size={14} /> Drag or swipe to rotate
      </p>
    </div>
  );
};

/* ---------------- Browser showcase for desktop screens ---------------- */
const BrowserShowcase: React.FC<{ shots: { src: string; caption: string }[]; url?: string }> = ({ shots, url }) => {
  const [i, setI] = useState(0);
  const tiltRef = useRef<HTMLDivElement>(null);
  const browserRef = useRef<HTMLDivElement>(null);
  const n = shots.length;

  const step = useCallback((dir: number) => setI((k) => (k + dir + n) % n), [n]);
  const swipe = useRef<{ x: number; t: number } | null>(null);
  const poke = useAutoplay(
    () => n > 1 && step(1),
    () => swipe.current !== null,
  );
  const userStep = useCallback(
    (dir: number) => {
      poke();
      step(dir);
    },
    [poke, step],
  );
  useWheelSwipe(browserRef, userStep);

  // Drag / swipe the screen with mouse, pen or finger
  const onDown = (e: React.PointerEvent) => {
    if (n < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    poke();
    swipe.current = { x: e.clientX, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    if (!s) return;
    swipe.current = null;
    const dx = e.clientX - s.x;
    if (isSwipe(dx, Math.max(1, performance.now() - s.t))) userStep(dx < 0 ? 1 : -1);
    else poke();
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') userStep(-1);
    if (e.key === 'ArrowRight') userStep(1);
  };

  const onMove = (e: React.PointerEvent) => {
    const el = tiltRef.current;
    if (!el || e.pointerType !== 'mouse' || reduced()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${-y * 6}deg`);
    el.style.setProperty('--ry', `${x * 8}deg`);
  };
  const onLeave = () => {
    tiltRef.current?.style.setProperty('--rx', '0deg');
    tiltRef.current?.style.setProperty('--ry', '0deg');
  };

  return (
    <div className={styles.browserBlock} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className={styles.browserTilt} ref={tiltRef}>
        <div
          className={`${styles.browser} ${n > 1 ? styles.swipeable : ''}`}
          ref={browserRef}
          data-cursor={n > 1 ? 'drag' : undefined}
          onPointerDown={onDown}
          onPointerUp={onUp}
          onPointerCancel={() => (swipe.current = null)}
          onKeyDown={onKey}
          tabIndex={n > 1 ? 0 : undefined}
          aria-label={n > 1 ? 'Desktop screens. Drag, swipe or use the arrow keys to browse.' : undefined}
        >
          <div className={styles.chrome}>
            <span className={styles.dots}>
              <i />
              <i />
              <i />
            </span>
            <span className={styles.url}>{url ? url.replace(/^https?:\/\//, '') : 'localhost'}</span>
          </div>
          <div className={styles.viewport}>
            {shots.map((s, k) => (
              <img
                key={s.src}
                src={s.src}
                alt={s.caption}
                loading="lazy"
                draggable={false}
                className={k === i ? styles.shotOn : ''}
                aria-hidden={k !== i}
              />
            ))}
          </div>
        </div>
      </div>
      <div className={styles.tabs} role="tablist" aria-label="Desktop screens">
        {shots.map((s, k) => (
          <button
            key={s.src}
            role="tab"
            aria-selected={k === i}
            className={`${styles.tab} ${k === i ? styles.tabOn : ''}`}
            onClick={() => {
              poke();
              setI(k);
            }}
          >
            <span className="mono">{String(k + 1).padStart(2, '0')}</span>
            {s.caption}
          </button>
        ))}
      </div>
      {n > 1 && (
        <p className={styles.dragHint}>
          <MoveHorizontal size={14} /> Drag or swipe to browse
        </p>
      )}
    </div>
  );
};

/* ---------------- Logo stage for projects without screens ---------------- */
const LogoStage: React.FC<{ project: Project }> = ({ project }) => (
  <div className={styles.logoStage} aria-hidden="true">
    <span className={styles.orbit} />
    <span className={`${styles.orbit} ${styles.orbit2}`} />
    <span className={`${styles.orbit} ${styles.orbit3}`} />
    <div className={styles.logoTile}>
      <img src={project.logo} alt="" />
    </div>
  </div>
);

/* ---------------- The view ---------------- */
const ProjectView: React.FC<Props> = ({ projectId, origin, getOrigin, onNavigate, onClosed }) => {
  const shellRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const closing = useRef(false);

  const index = projects.findIndex((p) => p.id === projectId);
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const study = caseStudies.find((c) => c.id === projectId);

  const phones = useMemo(() => (project.gallery ?? []).filter((g) => g.frame !== 'desktop'), [project]);
  const desktops = useMemo(() => (project.gallery ?? []).filter((g) => g.frame === 'desktop'), [project]);

  // Lock page scroll while open
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = '';
    };
  }, []);

  // Grow out of the clicked card
  useLayoutEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;
    if (reduced()) {
      gsap.fromTo(shell, { opacity: 0 }, { opacity: 1, duration: 0.3 });
      return;
    }
    gsap.fromTo(
      shell,
      { clipPath: insetFrom(origin) },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.05, ease: 'expo.inOut', clearProps: 'clipPath' },
    );
    // origin only matters on first open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Intro for each project's content
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    scrollRef.current?.scrollTo({ top: 0 });
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-intro]',
        { y: 50, opacity: 0, filter: 'blur(10px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, ease: 'expo.out', stagger: 0.07, delay: 0.35, clearProps: 'all' },
      );
      gsap.fromTo(
        `.${styles.ghostNum}`,
        { yPercent: 30, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1.6, ease: 'expo.out', delay: 0.2 },
      );
    }, el);
    return () => ctx.revert();
  }, [projectId]);

  // Reveal blocks as they scroll into the view, and drive the HUD progress
  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add(styles.shown);
            io.unobserve(e.target);
          }
        }),
      { root, rootMargin: '0px 0px -12% 0px' },
    );
    root.querySelectorAll('[data-reveal]').forEach((n) => io.observe(n));
    const onScroll = () => {
      const max = root.scrollHeight - root.clientHeight;
      const p = max > 0 ? root.scrollTop / max : 0;
      if (progressRef.current) progressRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%`;
      shellRef.current?.style.setProperty('--sp', String(p));
    };
    onScroll();
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      root.removeEventListener('scroll', onScroll);
    };
  }, [projectId]);

  const close = useCallback(() => {
    const shell = shellRef.current;
    if (!shell || closing.current) return;
    closing.current = true;
    if (reduced()) {
      onClosed();
      return;
    }
    gsap.to(shell, {
      clipPath: insetFrom(getOrigin(projectId)),
      duration: 0.85,
      ease: 'expo.inOut',
      onComplete: onClosed,
    });
  }, [getOrigin, onClosed, projectId]);

  const go = useCallback(
    (id: string) => {
      const el = contentRef.current;
      if (!el || reduced()) {
        onNavigate(id);
        return;
      }
      gsap.to(el, {
        opacity: 0,
        y: -40,
        filter: 'blur(12px)',
        duration: 0.45,
        ease: 'power3.in',
        onComplete: () => {
          onNavigate(id);
          gsap.set(el, { clearProps: 'all' });
        },
      });
    },
    [onNavigate],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  const num = String(index + 1).padStart(2, '0');
  const total = String(projects.length).padStart(2, '0');

  return createPortal(
    <div
      className={styles.shell}
      ref={shellRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pv-title"
      style={{ '--accent': project.accent } as React.CSSProperties}
    >
      <div className={styles.bg} aria-hidden="true">
        <span className={styles.glow} />
        <span className={styles.grid} />
      </div>

      {/* HUD */}
      <header className={styles.hud}>
        <button className={styles.back} onClick={close} autoFocus>
          <ArrowLeft size={16} />
          <span>Back</span>
          <kbd>Esc</kbd>
        </button>
        <div className={styles.hudMid}>
          <span className="mono">
            [ {num} / {total} ]
          </span>
          <span className={styles.hudName}>{project.name}</span>
        </div>
        <div className={styles.hudRight}>
          <span className="mono" ref={progressRef}>
            000%
          </span>
          <button className={styles.round} onClick={() => go(prev.id)} aria-label={`Previous project: ${prev.name}`}>
            <ChevronLeft size={18} />
          </button>
          <button className={styles.round} onClick={() => go(next.id)} aria-label={`Next project: ${next.name}`}>
            <ChevronRight size={18} />
          </button>
        </div>
        <span className={styles.hudBar} aria-hidden="true" />
      </header>
      <span className={`${styles.corner} ${styles.tl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.tr}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.bl}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.br}`} aria-hidden="true" />

      <div className={styles.scroll} ref={scrollRef} data-lenis-prevent>
        <div className={styles.content} ref={contentRef} key={project.id}>
          <span className={styles.ghostNum} aria-hidden="true">
            {num}
          </span>

          {/* Intro */}
          <section className={styles.intro}>
            <div className={styles.introText}>
              <span className={styles.eyebrow} data-intro>
                <span className={styles.idx}>{num}</span> // {project.category}
              </span>
              <h2 id="pv-title" className={styles.title} data-intro>
                <Scramble text={project.name} trigger="mount" duration={1100} delay={250} />
              </h2>
              <p className={styles.lead} data-intro>
                {study?.lead ?? project.description}
              </p>
              <div className={styles.ctas} data-intro>
                {project.live && (
                  <a href={project.live} target="_blank" rel="noreferrer" className="btn btn--primary">
                    Open live app <ArrowUpRight size={16} />
                  </a>
                )}
                {project.github ? (
                  <a href={project.github} target="_blank" rel="noreferrer" className="btn btn--ghost">
                    <FaGithub size={16} /> Source
                  </a>
                ) : (
                  !project.live && <span className={styles.soon}>Source coming soon</span>
                )}
              </div>
            </div>

            <dl className={styles.meta} data-intro>
              <div>
                <dt>Status</dt>
                <dd>
                  <i className={project.status === 'Live' ? styles.dotLive : styles.dotDev} /> {project.status}
                </dd>
              </div>
              <div>
                <dt>Platforms</dt>
                <dd>{project.platforms.join(' · ')}</dd>
              </div>
              <div>
                <dt>Stack</dt>
                <dd>{project.tech.slice(0, 4).join(' · ')}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>Design · Build · Ship</dd>
              </div>
            </dl>
          </section>

          {/* Stage */}
          <section className={styles.stage} data-intro>
            {desktops.length > 0 && <BrowserShowcase shots={desktops} url={project.live} />}
            {phones.length > 0 && (
              <>
                {desktops.length > 0 && (
                  <p className={styles.label} data-reveal>
                    // On the phone
                  </p>
                )}
                <PhoneRing shots={phones} name={project.name} />
              </>
            )}
            {!project.gallery?.length && <LogoStage project={project} />}
          </section>

          {/* Overview */}
          <section className={styles.overview}>
            <p className={styles.label} data-reveal>
              // Overview
            </p>
            <p className={styles.bigText} data-reveal>
              {project.description}
            </p>
          </section>

          {study && (
            <section className={styles.metrics} data-reveal>
              {study.metrics.map((m) => (
                <div key={m.label} className={styles.metric}>
                  <strong>{m.value}</strong>
                  <span>{m.label}</span>
                </div>
              ))}
            </section>
          )}

          {/* Deep dive */}
          <section className={styles.deep}>
            <p className={styles.label} data-reveal>
              // {study ? 'Under the hood' : 'Key features'}
            </p>
            {study ? (
              <div className={styles.groups}>
                {study.groups.map((g, gi) => {
                  const Icon = groupIcons[g.icon];
                  return (
                    <article key={g.title} className={styles.group} data-reveal style={{ '--i': gi } as React.CSSProperties}>
                      <div className={styles.groupHead}>
                        <span className={styles.groupIcon}>
                          <Icon size={18} />
                        </span>
                        <span className="mono">{String(gi + 1).padStart(2, '0')}</span>
                      </div>
                      <h3>{g.title}</h3>
                      <ul>
                        {g.points.slice(0, 2).map((pt) => (
                          <li key={pt}>{pt}</li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
              </div>
            ) : (
              <ul className={styles.featureList}>
                {project.features.slice(0, 6).map((f, fi) => (
                  <li key={f} data-reveal style={{ '--i': fi % 3 } as React.CSSProperties}>
                    <span className="mono">{String(fi + 1).padStart(2, '0')}</span>
                    <Check size={16} />
                    {f}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={styles.stack} data-reveal>
            <p className={styles.label}>// Built with</p>
            <div className={styles.chips}>
              {project.tech.map((t) => (
                <span key={t} className="chip chip--muted">
                  {t}
                </span>
              ))}
            </div>
          </section>

          {/* Next project */}
          <button
            className={styles.next}
            onClick={() => go(next.id)}
            style={{ '--next': next.accent } as React.CSSProperties}
            data-reveal
          >
            <span className={styles.nextLabel}>
              <span className="mono">Next project · {String(((index + 1) % projects.length) + 1).padStart(2, '0')}</span>
            </span>
            <span className={styles.nextName}>
              <img src={next.logo} alt="" />
              <Scramble text={next.name} trigger="hover" duration={600} />
            </span>
            <span className={styles.nextArrow}>
              <ArrowRight size={28} />
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ProjectView;

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { profile } from '../../data/portfolio';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import styles from './Hero.module.css';

gsap.registerPlugin(ScrollTrigger);

const Hero: React.FC<{ ready: boolean }> = ({ ready }) => {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Intro once the loader has finished, then scroll-linked motion
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      gsap.set([`.${styles.pane}`, `.${styles.photoWrap}`, `.${styles.letter}`, `.${styles.fade}`, `.${styles.streak}`], {
        autoAlpha: 0,
      });
    }, root);
    if (!ready) return () => ctx.revert();

    ctx.add(() => {
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .fromTo(
          `.${styles.pane}`,
          { autoAlpha: 0, y: (i: number) => (i % 2 ? -120 : 120), rotate: (i: number) => (i - 1.5) * 3 },
          { autoAlpha: 1, y: 0, rotate: 0, duration: 1.6, stagger: 0.1 },
        )
        .fromTo(
          `.${styles.photoWrap}`,
          { autoAlpha: 0, scale: 1.12, filter: 'blur(20px)' },
          { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 1.6, clearProps: 'filter' },
          0.2,
        )
        .fromTo(
          `.${styles.letter}`,
          { autoAlpha: 0, yPercent: 110, rotateX: -70 },
          { autoAlpha: 1, yPercent: 0, rotateX: 0, duration: 1.2, stagger: 0.06 },
          0.45,
        )
        .fromTo(`.${styles.fade}`, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09 }, 0.75)
        .fromTo(
          `.${styles.streak}`,
          { autoAlpha: 1, strokeDashoffset: 1400 },
          { autoAlpha: 1, strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' },
          0.6,
        );
      if (reduced) intro.progress(1);
    });

    // Scroll: panes split apart and the stage recedes
    ctx.add(() => {
      const st = { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.8 };
      gsap.to(`.${styles.paneTop}`, { yPercent: -30, scrollTrigger: st });
      gsap.to(`.${styles.paneL}`, { xPercent: -10, yPercent: 6, scrollTrigger: st });
      gsap.to(`.${styles.paneM}`, { yPercent: -18, scrollTrigger: st });
      gsap.to(`.${styles.paneR}`, { xPercent: 12, yPercent: 6, scrollTrigger: st });
      gsap.to(`.${styles.content}`, { y: -120, autoAlpha: 0, scrollTrigger: { ...st, end: '70% top' } });
      gsap.to(`.${styles.photo}`, { y: 80, scale: 1.06, scrollTrigger: st });
      gsap.to(stageRef.current, { scale: 0.92, borderRadius: 40, scrollTrigger: st });
    });

    return () => ctx.revert();
  }, [ready]);

  // Parallax: follows the mouse on desktop. On phones it follows the phone's tilt where the browser allows that
  // without a permission prompt (Android); until a tilt reading arrives the photo drifts slowly on its own.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const photo = stage.querySelector(`.${styles.photoInner}`);
    const panes = stage.querySelector(`.${styles.panes}`);
    const qx = gsap.quickTo(photo, 'x', { duration: 0.8, ease: 'power3' });
    const qy = gsap.quickTo(photo, 'y', { duration: 0.8, ease: 'power3' });
    const px = gsap.quickTo(panes, 'x', { duration: 1, ease: 'power3' });
    const py = gsap.quickTo(panes, 'y', { duration: 1, ease: 'power3' });
    const apply = (nx: number, ny: number) => {
      qx(nx * 26);
      qy(ny * 18);
      px(nx * -14);
      py(ny * -10);
    };

    if (!window.matchMedia('(hover: none)').matches) {
      const onMove = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        apply((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      };
      stage.addEventListener('pointermove', onMove);
      return () => stage.removeEventListener('pointermove', onMove);
    }

    stage.classList.add(styles.drift);
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: unknown } | undefined;
    if (!DOE || typeof DOE.requestPermission === 'function') return () => stage.classList.remove(styles.drift);

    const clamp = (v: number) => Math.max(-0.5, Math.min(0.5, v));
    let base: { b: number; g: number } | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      if (!base) {
        base = { b: e.beta, g: e.gamma };
        stage.classList.remove(styles.drift);
      }
      // Slowly re-centre so the photo settles whichever way the phone is held
      base.b += (e.beta - base.b) * 0.01;
      base.g += (e.gamma - base.g) * 0.01;
      apply(clamp((e.gamma - base.g) / 40), clamp((e.beta - base.b) / 40));
    };
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      window.removeEventListener('deviceorientation', onTilt);
      stage.classList.remove(styles.drift);
    };
  }, []);

  return (
    <section id="home" className={styles.hero} ref={rootRef}>
      <div className={styles.stage} ref={stageRef}>
        {/* Glass shards. Their edges run above and beside the text, never through it. */}
        <svg className={styles.panes} viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="pTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2a4a78" stopOpacity="0.75" />
              <stop offset="1" stopColor="#101a2c" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="pL" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#14223c" stopOpacity="0.92" />
              <stop offset="1" stopColor="#070b13" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="pM" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#24406a" stopOpacity="0.7" />
              <stop offset="1" stopColor="#0c1424" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="pR" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#13254a" stopOpacity="0.9" />
              <stop offset="1" stopColor="#0a1420" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7dd3fc" stopOpacity="0" />
              <stop offset="0.5" stopColor="#dbeafe" stopOpacity="1" />
              <stop offset="1" stopColor="#a5b4fc" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className={`${styles.pane} ${styles.paneL}`}>
            <polygon points="0,150 330,0 690,0 630,700 0,700" fill="url(#pL)" stroke="url(#edge)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
          <g className={`${styles.pane} ${styles.paneTop}`}>
            <polygon points="0,0 300,0 0,135" fill="url(#pTop)" stroke="url(#edge)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
          <g className={`${styles.pane} ${styles.paneM}`}>
            <polygon points="712,0 960,0 700,330" fill="url(#pM)" stroke="url(#edge)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
          <g className={`${styles.pane} ${styles.paneR}`}>
            <polygon points="985,0 1200,0 1200,700 655,700 705,365" fill="url(#pR)" stroke="url(#edge)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
          <path
            className={styles.streak}
            d="M 640 700 C 760 600, 860 470, 980 400 S 1150 300, 1240 280"
            fill="none"
            stroke="url(#streak)"
            strokeWidth="2.2"
            strokeDasharray="1400"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className={styles.photoWrap}>
          <div className={styles.photoInner}>
            <div className={styles.aura} />
            <img src={profile.portrait} alt={`Portrait of ${profile.name}`} className={styles.photo} />
            <div className={styles.halo} />
            <div className={styles.photoShine} />
            <div className={styles.photoFade} />
          </div>
        </div>

        <div className={styles.content}>
          <span className={`${styles.eyebrow} ${styles.fade}`}>
            <span className={styles.pulse} /> {profile.eyebrow}
          </span>
          <h1 className={styles.name} aria-label={profile.name}>
            {profile.name.toUpperCase().split('').map((c, i) => (
              <span key={i} className={styles.letterMask} aria-hidden="true">
                <span className={styles.letter}>{c}</span>
              </span>
            ))}
          </h1>
          <p className={`${styles.role} ${styles.fade}`}>
            {profile.fullTitle} <span>/</span> {profile.secondaryTitle}
          </p>
          <p className={`${styles.tagline} ${styles.fade}`}>{profile.tagline}</p>
          <div className={`${styles.actions} ${styles.fade}`}>
            <a href="#projects" className="btn btn--primary" onClick={(e) => (e.preventDefault(), scrollToTarget('#projects'))}>
              Explore My Work <ArrowUpRight size={18} />
            </a>
            <a href="#contact" className="btn btn--ghost" onClick={(e) => (e.preventDefault(), scrollToTarget('#contact'))}>
              Get In Touch
            </a>
          </div>
        </div>

        <button className={`${styles.scrollHint} ${styles.fade}`} onClick={() => scrollToTarget('#stats')} aria-label="Scroll down">
          <ArrowDown size={16} />
        </button>
      </div>
    </section>
  );
};

export default Hero;

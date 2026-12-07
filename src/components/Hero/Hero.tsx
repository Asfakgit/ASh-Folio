import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { profile } from '../../data/portfolio';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import styles from './Hero.module.css';

gsap.registerPlugin(ScrollTrigger);

// Mission-control boot lines (facts from the site only)
const BOOT_LINES = [
  ['> ashfak.sys', 'boot'],
  ['> modules', 'react · capacitor · nllb-200'],
  ['> offline sync', 'ok'],
  ['> products online', '5'],
  ['> locating developer', 'target acquired'],
];

const pad = (n: number, len = 2) => String(n).padStart(len, '0');

const Hero: React.FC<{ ready: boolean }> = ({ ready }) => {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  // Boot sequence, then the intro, then the target lock. Runs once the loader has finished.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      gsap.set(
        [`.${styles.pane}`, `.${styles.photoWrap}`, `.${styles.letter}`, `.${styles.fade}`, `.${styles.streak}`, `.${styles.hud}`, `.${styles.lock}`],
        { autoAlpha: 0 },
      );
    }, root);
    if (!ready) return () => ctx.revert();

    let master: gsap.core.Timeline | null = null;
    ctx.add(() => {
      const boot = gsap.timeline();
      boot.set(`.${styles.boot}`, { autoAlpha: 1 });
      root.querySelectorAll<HTMLElement>(`.${styles.bootLine}`).forEach((line) => {
        const len = line.textContent?.length ?? 20;
        boot.fromTo(
          line,
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: Math.min(0.32, len * 0.009), ease: `steps(${len})` },
          '+=0.04',
        );
      });
      boot
        .to({}, { duration: 0.18 })
        .to(`.${styles.boot}`, { clipPath: 'inset(0 0 100% 0)', duration: 0.5, ease: 'power3.inOut' })
        .set(`.${styles.boot}`, { autoAlpha: 0 });

      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .fromTo(
          `.${styles.pane}`,
          { autoAlpha: 0, y: (i: number) => (i === 1 ? -120 : 120), rotate: (i: number) => (i - 1) * 4 },
          { autoAlpha: 1, y: 0, rotate: 0, duration: 1.6, stagger: 0.12 },
        )
        .fromTo(
          `.${styles.photoWrap}`,
          { autoAlpha: 0, scale: 1.15, filter: 'blur(20px)' },
          { autoAlpha: 1, scale: 1, filter: 'blur(0px)', duration: 1.6 },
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
          { autoAlpha: 1, strokeDashoffset: 1600 },
          { autoAlpha: 1, strokeDashoffset: 0, duration: 2.2, ease: 'power2.inOut' },
          0.6,
        )
        // Brackets sweep in from the edges and lock onto the photo
        .fromTo(
          `.${styles.lock}`,
          { autoAlpha: 0, scale: 2.6 },
          { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'expo.inOut' },
          0.7,
        )
        .fromTo(`.${styles.lock}`, { scale: 1 }, { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' })
        .fromTo(`.${styles.lockLabel}`, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.5 }, '<')
        .fromTo(`.${styles.hud}`, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 }, 1.1)
        .call(() => root.querySelector(`.${styles.name}`)?.classList.add(styles.glitchOn), [], 1.6);

      master = gsap.timeline();
      master.add(boot).addLabel('reveal').add(intro, 'reveal-=0.3');
      if (reduced) master.progress(1);
    });

    // Click or any key skips the boot sequence
    const skip = () => {
      if (master && master.time() < (master.labels.reveal ?? 0)) master.seek('reveal');
    };
    const bootEl = root.querySelector(`.${styles.boot}`);
    bootEl?.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip, { once: true });

    // Scroll: panes split apart and the stage recedes
    ctx.add(() => {
      const st = { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.8 };
      gsap.to(`.${styles.paneL}`, { xPercent: -14, yPercent: 6, scrollTrigger: st });
      gsap.to(`.${styles.paneM}`, { yPercent: -18, scrollTrigger: st });
      gsap.to(`.${styles.paneR}`, { xPercent: 14, yPercent: 6, scrollTrigger: st });
      gsap.to(`.${styles.content}`, { y: -120, autoAlpha: 0, scrollTrigger: { ...st, end: '70% top' } });
      gsap.to(`.${styles.photo}`, { y: 80, scale: 1.06, scrollTrigger: st });
      gsap.to(stageRef.current, { scale: 0.92, borderRadius: 40, scrollTrigger: st });
    });

    return () => {
      bootEl?.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      ctx.revert();
    };
  }, [ready]);

  // Live HUD readouts: local clock, uptime and pointer position
  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const clock = root.querySelector<HTMLElement>('[data-hud="clock"]');
    const uptime = root.querySelector<HTMLElement>('[data-hud="uptime"]');
    const coords = root.querySelector<HTMLElement>('[data-hud="coords"]');
    const start = Date.now();
    const tick = () => {
      const d = new Date();
      if (clock) clock.textContent = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
      const up = Math.floor((Date.now() - start) / 1000);
      if (uptime) uptime.textContent = `${pad(Math.floor(up / 3600))}:${pad(Math.floor(up / 60) % 60)}:${pad(up % 60)}`;
    };
    tick();
    const id = window.setInterval(tick, 1000);
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = stage.getBoundingClientRect();
        if (coords) coords.textContent = `X ${pad(Math.round(e.clientX - r.left), 4)} · Y ${pad(Math.round(e.clientY - r.top), 4)}`;
      });
    };
    stage.addEventListener('pointermove', onMove);
    return () => {
      window.clearInterval(id);
      cancelAnimationFrame(raf);
      stage.removeEventListener('pointermove', onMove);
    };
  }, []);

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
        <svg className={styles.panes} viewBox="0 0 1200 700" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="pL" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#16284a" stopOpacity="0.85" />
              <stop offset="1" stopColor="#0c1017" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="pM" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1c2638" stopOpacity="0.9" />
              <stop offset="1" stopColor="#0c1424" stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id="pR" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#13254a" stopOpacity="0.9" />
              <stop offset="1" stopColor="#0a1420" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
              <stop offset="1" stopColor="#fff" stopOpacity="0.04" />
            </linearGradient>
            <linearGradient id="streak" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#7dd3fc" stopOpacity="0" />
              <stop offset="0.5" stopColor="#dbeafe" stopOpacity="1" />
              <stop offset="1" stopColor="#a5b4fc" stopOpacity="0" />
            </linearGradient>
          </defs>
          <g className={`${styles.pane} ${styles.paneL}`}>
            <polygon points="0,0 310,0 540,700 0,700" fill="url(#pL)" stroke="url(#edge)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
          <g className={`${styles.pane} ${styles.paneM}`}>
            <polygon points="335,0 800,0 565,700" fill="url(#pM)" stroke="url(#edge)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
          <g className={`${styles.pane} ${styles.paneR}`}>
            <polygon points="825,0 1200,0 1200,700 590,700" fill="url(#pR)" stroke="url(#edge)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          </g>
          <path
            className={styles.streak}
            d="M -20 560 C 300 520, 560 420, 760 330 S 1100 140, 1240 90"
            fill="none"
            stroke="url(#streak)"
            strokeWidth="2.2"
            strokeDasharray="1600"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        <div className={styles.photoWrap}>
          <div className={styles.photoInner}>
            <div className={styles.aura} />
            <img src={profile.portrait} alt={`Portrait of ${profile.name}`} className={styles.photo} />
            <div className={styles.photoShine} />
            <div className={styles.lock} aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <span className={styles.scan} />
              <span className={styles.lockLabel}>
                <b /> Target locked · {profile.name}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.content}>
          <span className={`${styles.eyebrow} ${styles.fade}`}>
            <span className={styles.pulse} /> {profile.eyebrow}
          </span>
          <h1 className={styles.name} aria-label={profile.name} data-text={profile.name.toUpperCase()}>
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

        <div className={`${styles.hud} ${styles.hudTL}`} aria-hidden="true">
          <b /> SYS online · local <span data-hud="clock">00:00:00</span>
        </div>
        <div className={`${styles.hud} ${styles.hudTR}`} aria-hidden="true">
          Status <span>Open to new projects</span>
        </div>
        <div className={`${styles.hud} ${styles.hudBR}`} aria-hidden="true">
          Uptime <span data-hud="uptime">00:00:00</span>
          <span className={styles.hudCoords} data-hud="coords">
            X 0000 · Y 0000
          </span>
        </div>

        <div className={styles.boot} aria-hidden="true">
          <div className={styles.bootBox}>
            {BOOT_LINES.map(([k, v]) => (
              <p key={k} className={styles.bootLine}>
                <span>{k}</span>
                <em>{v}</em>
              </p>
            ))}
            <span className={styles.bootSkip}>click, tap or press any key to skip</span>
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

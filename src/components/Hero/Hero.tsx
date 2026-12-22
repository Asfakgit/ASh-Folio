import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ArrowDown, MessageCircle } from 'lucide-react';
import { profile, stats, techStack } from '../../data/portfolio';
import { TECH_ICONS } from '../../data/techIcons';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import Scramble from '../Scramble/Scramble';
import styles from './Hero.module.css';

gsap.registerPlugin(ScrollTrigger);

type Pt = [number, number];
type Piece = {
  pts: Pt[];
  /** dark: the tinted glass the text sits on. glass: a lighter, see-through chip. */
  tint?: 'dark' | 'glass';
  /** How far the piece follows the mouse (negative moves against it) and how much it tilts */
  depth: number;
  spin: number;
  /** Where the piece drifts while scrolling away, in % of the card */
  scroll: Pt;
  /** The piece that shows the face carries the photo's alt text */
  face?: boolean;
};

/** The broken glass card, in a 1200 × 700 box stretched over the hero card. Wide screens: a break beside the text
 *  and a V chipped off the top right. Phones: one break across the photo and a chip off the top corner; the break's
 *  real position comes from tallPieces once the text has been measured. No break ever crosses the text. */
const PIECES: Record<'wide' | 'tall', Piece[]> = {
  wide: [
    { pts: [[0, 0], [394, 0], [700, 430], [558, 700], [0, 700]], tint: 'dark', depth: 0, spin: 0, scroll: [-6, 3] },
    {
      pts: [[394, 0], [941, 0], [1060, 220], [1154, 0], [1200, 0], [1200, 700], [558, 700], [700, 430]],
      depth: 1,
      spin: 0.6,
      scroll: [4, 3],
      face: true,
    },
    { pts: [[941, 0], [1154, 0], [1060, 220]], tint: 'glass', depth: 2, spin: 6, scroll: [6, -40] },
  ],
  tall: [
    { pts: [[0, 0], [674, 0], [930, 150], [1200, 92], [1200, 249], [0, 330]], depth: 1, spin: 0.6, scroll: [0, -4], face: true },
    { pts: [[0, 330], [1200, 249], [1200, 700], [0, 700]], tint: 'dark', depth: 0, spin: 0, scroll: [0, 4] },
    { pts: [[674, 0], [1200, 0], [1200, 92], [930, 150]], tint: 'glass', depth: 2, spin: 6, scroll: [8, -30] },
  ],
};

/** Stacked layout: phones and tablets held upright. A phone on its side keeps the side-by-side layout. */
const NARROW = '(max-width: 900px) and (orientation: portrait)';

/** The card's size and where its text starts, in pixels */
type Cut = { w: number; h: number; top: number };

/** Phones: where the break meets the card's left and right edges, in pixels from the top. It runs just above the
 *  first line of text, whatever the screen height, rising to the right. */
function crack({ w, h, top }: Cut): [number, number] {
  const leftPx = Math.max(top - 18, h * 0.2);
  return [leftPx, Math.max(leftPx - Math.min(w * 0.22, 120), leftPx * 0.55)];
}

/** Phones: the pieces around that break. The chip off the top corner scales with the photo above it, but never
 *  grows past a corner's worth on tall screens. */
function tallPieces({ w, h, top }: Cut): Piece[] {
  const [leftPx, rightPx] = crack({ w, h, top });
  const box = (px: number) => (px / h) * 700;
  const left = box(leftPx);
  const right = box(rightPx);
  const chip = box(Math.min(rightPx * 0.37, w * 0.27));
  const notch = box(Math.min(rightPx * 0.6, w * 0.44));
  const [face, dark, glass] = PIECES.tall;
  return [
    { ...face, pts: [[0, 0], [674, 0], [930, notch], [1200, chip], [1200, right], [0, left]] },
    { ...dark, pts: [[0, left], [1200, right], [1200, 700], [0, 700]] },
    { ...glass, pts: [[674, 0], [1200, 0], [1200, chip], [930, notch]] },
  ];
}

/** Average of a piece's corners, in the 1200 × 700 box: the point it tilts around and pushes away from */
const centre = (pts: Pt[]): Pt => [
  pts.reduce((t, [x]) => t + x, 0) / pts.length,
  pts.reduce((t, [, y]) => t + y, 0) / pts.length,
];

/** One piece's outline as an SVG mask image, in real pixels: inset by half the gap, every corner rounded (blur + threshold). */
function pieceMask(w: number, h: number, pts: Pt[], gap: number, round: number) {
  const p = pts.map(([x, y]) => `${((x * w) / 1200).toFixed(1)},${((y * h) / 700).toFixed(1)}`).join(' ');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>` +
    `<filter id="r" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="${round}"/>` +
    `<feComponentTransfer><feFuncA type="linear" slope="18" intercept="-8.5"/></feComponentTransfer></filter>` +
    `<mask id="m"><polygon points="${p}" fill="#fff"/>` +
    `<polygon points="${p}" fill="none" stroke="#000" stroke-width="${gap}" stroke-linejoin="round"/></mask></defs>` +
    `<g filter="url(#r)"><rect width="${w}" height="${h}" fill="#fff" mask="url(#m)"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const [eyebrowMain, ...eyebrowRest] = profile.eyebrow.split(' · ');

/** Stacked layout: the line under the name cycles through every title, decoding each in turn */
const ROLES = [...new Set([...profile.eyebrow.split(' · '), profile.fullTitle, profile.secondaryTitle])];
/** Stacked layout: two figures from the Stats section float on glass cards beside the photo */
const CHIPS = [
  { ...stats[1], side: 'left' },
  { ...stats[0], side: 'right' },
] as const;

const Hero: React.FC<{ ready: boolean }> = ({ ready }) => {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<'wide' | 'tall'>(() => (window.matchMedia(NARROW).matches ? 'tall' : 'wide'));
  const [cut, setCut] = useState<Cut | null>(null);
  // The pieces' outlines. Depth, spin and scroll drift never change with the outline, so the motion effects
  // below read those from PIECES[kind] and don't restart on every resize.
  const pieces = useMemo(() => (kind === 'tall' && cut ? tallPieces(cut) : PIECES[kind]), [kind, cut]);
  const tall = kind === 'tall';
  const [roleIx, setRoleIx] = useState(0);

  // Stacked layout: a new title every few seconds once the intro has played
  useEffect(() => {
    if (!tall || !ready) return;
    const id = window.setInterval(() => setRoleIx((i) => (i + 1) % ROLES.length), 2800);
    return () => window.clearInterval(id);
  }, [tall, ready]);

  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const onChange = () => setKind(mq.matches ? 'tall' : 'wide');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Intro once the loader has finished: the pieces settle, the photo sharpens, the edges light up, then the text
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      gsap.set([`.${styles.layer}`, `.${styles.photoWrap}`, `.${styles.letter}`, `.${styles.fade}`], {
        autoAlpha: 0,
      });
      gsap.set(`.${styles.rim}`, { strokeDashoffset: 1 });
      gsap.set(root.querySelectorAll(`.${styles.chip}`), { autoAlpha: 0 });
    }, root);
    if (!ready) return () => ctx.revert();

    ctx.add(() => {
      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
      intro
        .fromTo(
          `.${styles.layer}`,
          { autoAlpha: 0, y: (i: number) => (i % 2 ? -60 : 60), rotation: (i: number) => (i - 1) * 2 },
          { autoAlpha: 1, y: 0, rotation: 0, duration: 1.4, stagger: 0.1 },
        )
        .fromTo(`.${styles.photoWrap}`, { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, 0.2)
        .to(`.${styles.rim}`, { strokeDashoffset: 0, duration: 1.1, stagger: 0.12, ease: 'power3.inOut' }, 0.35)
        .fromTo(
          `.${styles.letter}`,
          { autoAlpha: 0, yPercent: 110, rotateX: -70 },
          { autoAlpha: 1, yPercent: 0, rotateX: 0, duration: 1.2, stagger: 0.06 },
          0.45,
        )
        .fromTo(`.${styles.fade}`, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09 }, 0.75)
        .fromTo(
          root.querySelectorAll(`.${styles.chip}`),
          { autoAlpha: 0, scale: 0.5 },
          { autoAlpha: 1, scale: 1, duration: 0.9, stagger: 0.18, ease: 'back.out(1.7)' },
          1.1,
        );
      if (reduced) intro.progress(1);
    });

    return () => ctx.revert();
  }, [ready]);

  // Scroll: the broken pieces drift apart and the stage recedes
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !ready) return;
    const ctx = gsap.context(() => {
      const st = { trigger: root, start: 'top top', end: 'bottom top', scrub: 0.8 };
      root.querySelectorAll<HTMLElement>(`.${styles.layer}`).forEach((el, i) => {
        const [xPercent, yPercent] = PIECES[kind][i]?.scroll ?? [0, 0];
        gsap.to(el, { xPercent, yPercent, scrollTrigger: st });
      });
      gsap.to(`.${styles.content}`, { y: -120, autoAlpha: 0, scrollTrigger: { ...st, end: '70% top' } });
      const chips = root.querySelector(`.${styles.chips}`);
      if (chips) gsap.to(chips, { y: -90, autoAlpha: 0, scrollTrigger: { ...st, end: '45% top' } });
      gsap.to(`.${styles.photo}`, { y: 80, scale: 1.06, scrollTrigger: st });
      gsap.to(stageRef.current, { scale: 0.92, scrollTrigger: st });
    }, root);
    return () => ctx.revert();
  }, [ready, kind]);

  // Measure the card and where its text starts (offsetTop ignores the GSAP transforms on both)
  useEffect(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!stage || !content) return;
    const measure = () => {
      const w = Math.round(stage.offsetWidth);
      const h = Math.round(stage.offsetHeight);
      if (!w || !h) return;
      const first = content.firstElementChild as HTMLElement | null;
      const top = Math.round(content.offsetTop + (first?.offsetTop ?? 0));
      setCut((c) => (c && c.w === w && c.h === h && c.top === top ? c : { w, h, top }));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(content);
    return () => ro.disconnect();
  }, []);

  // Cut each layer to its piece's rounded shape, in the card's real pixels so the corners stay round.
  // Phones: the photo also ends where the text starts.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !cut) return;
    const tall = kind === 'tall';
    stage.style.setProperty('--text-top', `${cut.top}px`);
    const [crackLeft, crackRight] = crack(cut);
    stage.style.setProperty('--crack-left', `${Math.round(crackLeft)}px`);
    stage.style.setProperty('--crack-right', `${Math.round(crackRight)}px`);
    stage.querySelectorAll<HTMLElement>(`.${styles.layer}`).forEach((el, i) => {
      if (!pieces[i]) return;
      const mask = pieceMask(cut.w, cut.h, pieces[i].pts, tall ? 8 : 12, tall ? 5 : 8);
      el.style.setProperty('mask-image', mask);
      el.style.setProperty('-webkit-mask-image', mask);
    });
  }, [kind, pieces, cut]);

  // The pieces follow the mouse, each by a different amount (and the near ones tilt), like loose glass.
  // On phones they follow the phone's tilt where the browser allows it without a prompt (Android), and
  // drift slowly on their own until a tilt reading arrives.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const loose = PIECES[kind];
    const layers = [...stage.querySelectorAll<HTMLElement>(`.${styles.layer}`)];
    const movers = layers.map((el) => ({
      x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
      y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
      r: gsap.quickTo(el, 'rotation', { duration: 1.1, ease: 'power3' }),
    }));
    // The floating cards sit nearest the viewer, so they move the most
    const chipMovers = [...stage.querySelectorAll<HTMLElement>(`.${styles.chip}`)].map((el) => ({
      x: gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }),
      y: gsap.quickTo(el, 'y', { duration: 1.1, ease: 'power3' }),
    }));
    // The whole card also tilts in 3D toward the pointer, like a pane of glass held in the hand
    gsap.set(stage, { transformPerspective: 1400 });
    const tiltX = gsap.quickTo(stage, 'rotationX', { duration: 1, ease: 'power3' });
    const tiltY = gsap.quickTo(stage, 'rotationY', { duration: 1, ease: 'power3' });
    // Each piece follows the pointer by its depth, tilts by its spin, and while the pointer is over the card
    // the pieces also ease apart from the middle, so the gaps between them open up
    const push = loose.map((p) => {
      const [cx, cy] = centre(p.pts);
      const dx = cx - 600;
      const dy = (cy - 350) * (12 / 7);
      const len = Math.hypot(dx, dy) || 1;
      const k = p.tint === 'glass' ? 1.6 : 1;
      return [(dx / len) * k, (dy / len) * k];
    });
    let last: Pt = [0, 0];
    let spread = 0;
    const apply = (nx: number, ny: number) => {
      last = [nx, ny];
      movers.forEach((m, i) => {
        const p = loose[i];
        if (!p) return;
        m.x(nx * 30 * p.depth + push[i][0] * 12 * spread);
        m.y(ny * 22 * p.depth + push[i][1] * 12 * spread);
        m.r(nx * p.spin);
      });
      chipMovers.forEach((m, i) => {
        m.x(nx * (44 + i * 14));
        m.y(ny * (32 + i * 10));
      });
      tiltY(nx * 9);
      tiltX(-ny * 7);
    };

    if (!window.matchMedia('(hover: none)').matches) {
      const onMove = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        spread = 1;
        apply((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      };
      const onEnter = () => {
        spread = 1;
        apply(...last);
      };
      const onLeave = () => {
        spread = 0;
        apply(0, 0);
      };
      stage.addEventListener('pointermove', onMove);
      stage.addEventListener('pointerenter', onEnter);
      stage.addEventListener('pointerleave', onLeave);
      return () => {
        stage.removeEventListener('pointermove', onMove);
        stage.removeEventListener('pointerenter', onEnter);
        stage.removeEventListener('pointerleave', onLeave);
      };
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
      // Slowly re-centre so the pieces settle whichever way the phone is held
      base.b += (e.beta - base.b) * 0.01;
      base.g += (e.gamma - base.g) * 0.01;
      apply(clamp((e.gamma - base.g) / 40), clamp((e.beta - base.b) / 40));
    };
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      window.removeEventListener('deviceorientation', onTilt);
      stage.classList.remove(styles.drift);
    };
  }, [kind]);

  return (
    <section id="home" className={styles.hero} ref={rootRef}>
      <div className={styles.stage} ref={stageRef}>
        {/* Shared glass gradients for all the pieces */}
        <svg className={styles.defs} aria-hidden="true">
          <defs>
            <linearGradient id="heroDark" x1="0" y1="0" x2="1" y2="0.6">
              <stop offset="0" stopColor="#16284a" stopOpacity="0.95" />
              <stop offset="1" stopColor="#0a101c" stopOpacity="0.9" />
            </linearGradient>
            <linearGradient id="heroSheen" x1="0" y1="0" x2="0.7" y2="1">
              <stop offset="0" stopColor="#e0f2fe" stopOpacity="0.1" />
              <stop offset="0.45" stopColor="#e0f2fe" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="heroGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#bae6fd" stopOpacity="0.2" />
              <stop offset="1" stopColor="#7dd3fc" stopOpacity="0.04" />
            </linearGradient>
          </defs>
        </svg>

        {/* The broken glass card: each piece is a full copy of the scene cut to its own rounded shape,
            so it can move on its own. The photo shifting between pieces reads as refraction. */}
        {pieces.map((p, i) => {
          const pts = p.pts.map(([x, y]) => `${x},${y}`).join(' ');
          const [cx, cy] = centre(p.pts);
          return (
            <div
              key={`${kind}-${i}`}
              className={styles.layer}
              style={{ transformOrigin: `${(cx / 12).toFixed(1)}% ${(cy / 7).toFixed(1)}%` }}
              aria-hidden={!p.face}
            >
              <div className={styles.layerBg} />
              {p.tint === 'dark' && (
                <svg className={styles.layerSvg} viewBox="0 0 1200 700" preserveAspectRatio="none">
                  <polygon points={pts} fill="url(#heroDark)" />
                  <polygon points={pts} fill="url(#heroSheen)" />
                </svg>
              )}
              <div className={styles.photoWrap}>
                <img src={profile.portrait} alt={p.face ? `Portrait of ${profile.name}` : ''} className={styles.photo} />
                <div className={styles.photoFade} />
              </div>
              <svg className={`${styles.layerSvg} ${styles.layerTop}`} viewBox="0 0 1200 700" preserveAspectRatio="none">
                {p.tint === 'glass' && <polygon points={pts} fill="url(#heroGlass)" />}
                <polygon className={styles.rim} points={pts} pathLength={1} />
              </svg>
              <div className={styles.glint} />
            </div>
          );
        })}

        {/* Stacked layout: figures on floating glass cards beside the face (the Stats section, just below, has them in full) */}
        {tall && (
          <div className={styles.chips} aria-hidden="true">
            {CHIPS.map(({ value, suffix, label, short, side }) => (
              <div key={label} className={`${styles.chip} ${side === 'left' ? styles.chipLeft : styles.chipRight}`}>
                <strong>
                  {String(value).padStart(2, '0')}
                  {suffix}
                </strong>
                <small>{short ?? label}</small>
              </div>
            ))}
          </div>
        )}

        <div className={styles.content} ref={contentRef}>
          <span className={`${styles.eyebrow} ${styles.fade}`}>
            <span className={styles.pulse} />
            {tall ? (
              <span>Available for work</span>
            ) : (
              <span>
                {eyebrowMain}
                {/* Phones on their side drop the rest: the line under the name already says it */}
                {eyebrowRest.length > 0 && <span className={styles.eyebrowMore}> · {eyebrowRest.join(' · ')}</span>}
              </span>
            )}
          </span>
          <h1 className={styles.name} aria-label={profile.name}>
            {profile.name.toUpperCase().split('').map((c, i) => (
              <span key={i} className={styles.letterMask} aria-hidden="true">
                <span className={styles.letter} style={{ '--i': i } as React.CSSProperties}>
                  {c}
                </span>
              </span>
            ))}
          </h1>
          {tall ? (
            <p className={`${styles.role} ${styles.roleLive} ${styles.fade}`}>
              <span className={styles.srOnly}>{ROLES.join(', ')}</span>
              <span className={styles.rolePrompt} aria-hidden="true">
                &gt;
              </span>
              <span aria-hidden="true">
                <Scramble text={ROLES[roleIx]} trigger="manual" play={roleIx} duration={700} />
              </span>
              <i className={styles.caret} aria-hidden="true" />
            </p>
          ) : (
            <p className={`${styles.role} ${styles.fade}`}>
              {profile.fullTitle} <span>/</span> {profile.secondaryTitle}
            </p>
          )}
          <p className={`${styles.tagline} ${styles.fade}`}>{profile.tagline}</p>
          <div className={`${styles.actions} ${styles.fade}`}>
            <a href="#projects" className="btn btn--primary" onClick={(e) => (e.preventDefault(), scrollToTarget('#projects'))}>
              Explore My Work <ArrowUpRight size={18} />
            </a>
            <a
              href="#contact"
              className={`btn btn--ghost ${styles.contactBtn}`}
              onClick={(e) => (e.preventDefault(), scrollToTarget('#contact'))}
            >
              <MessageCircle className={styles.contactIcon} size={20} aria-hidden="true" />
              <span className={styles.contactLabel}>Get In Touch</span>
            </a>
          </div>

          {/* Stacked layout: the tech stack scrolls past along the bottom of the card */}
          {tall && (
            <div className={`${styles.marquee} ${styles.fade}`} role="group" aria-label="Tech stack">
              <div className={styles.track}>
                {[0, 1].map((copy) =>
                  techStack.map((name) => {
                    const { icon: Icon, color } = TECH_ICONS[name];
                    return (
                      <span
                        key={`${copy}-${name}`}
                        className={styles.tech}
                        style={{ '--c': color } as React.CSSProperties}
                        aria-hidden={copy === 1 || undefined}
                      >
                        <Icon aria-hidden="true" />
                        {name}
                      </span>
                    );
                  }),
                )}
              </div>
            </div>
          )}
        </div>

        <button className={`${styles.scrollHint} ${styles.fade}`} onClick={() => scrollToTarget('#stats')} aria-label="Scroll down">
          <ArrowDown size={16} />
        </button>
      </div>
    </section>
  );
};

export default Hero;

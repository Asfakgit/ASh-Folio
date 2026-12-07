import React, { useEffect, useMemo, useRef } from 'react';
import styles from './ShatterReveal.module.css';

/**
 * Covers a section with a faceted ice sheet that cracks and shatters as the section scrolls in.
 * Scroll-scrubbed: scrolling back up re-forms the sheet. Off for prefers-reduced-motion.
 */

type Pt = [number, number];
type Shard = {
  pts: Pt[];
  box: { x: number; y: number; w: number; h: number };
  origin: string;
  delay: number;
  dir: Pt;
  dist: number;
  z: number;
  axis: [number, number, number];
  spin: number;
  shade: number;
  angle: number;
};

// Small seeded PRNG so every section gets its own, stable crack pattern
const mulberry32 = (seed: number) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const buildShards = (seed: number, cols: number, rows: number) => {
  const rnd = mulberry32(seed);
  const grid: Pt[][] = [];
  for (let r = 0; r <= rows; r++) {
    grid.push([]);
    for (let c = 0; c <= cols; c++) {
      const edgeX = c === 0 || c === cols;
      const edgeY = r === 0 || r === rows;
      const jx = edgeX ? 0 : (rnd() - 0.5) * (70 / cols);
      const jy = edgeY ? 0 : (rnd() - 0.5) * (70 / rows);
      grid[r].push([(c / cols) * 100 + jx, (r / rows) * 100 + jy]);
    }
  }
  const crack: Pt = [30 + rnd() * 40, 25 + rnd() * 30];
  const tris: Pt[][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const a = grid[r][c];
      const b = grid[r][c + 1];
      const d = grid[r + 1][c];
      const e = grid[r + 1][c + 1];
      if ((r + c) % 2) tris.push([a, b, e], [a, e, d]);
      else tris.push([a, b, d], [b, e, d]);
    }
  }
  const maxDist = Math.hypot(100, 100);
  const shards: Shard[] = tris.map((pts) => {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    const w = Math.max(...xs) - x;
    const h = Math.max(...ys) - y;
    const cx = (xs[0] + xs[1] + xs[2]) / 3;
    const cy = (ys[0] + ys[1] + ys[2]) / 3;
    const vx = cx - crack[0];
    const vy = cy - crack[1];
    const len = Math.hypot(vx, vy) || 1;
    return {
      pts: pts.map(([px, py]) => [((px - x) / w) * 100, ((py - y) / h) * 100] as Pt),
      box: { x, y, w, h },
      origin: `${((cx - x) / w) * 100}% ${((cy - y) / h) * 100}%`,
      delay: len / maxDist,
      dir: [vx / len, vy / len],
      dist: 0.45 + rnd() * 0.5,
      z: 120 + rnd() * 380,
      axis: [rnd() - 0.5, rnd() - 0.5, rnd() * 0.6],
      spin: (rnd() > 0.5 ? 1 : -1) * (40 + rnd() * 140),
      shade: 0.05 + rnd() * 0.16,
      angle: Math.round(100 + rnd() * 120),
    };
  });
  // Unique edges for the glowing crack lines
  const seen = new Set<string>();
  const edges: [Pt, Pt][] = [];
  for (const t of tris) {
    for (let i = 0; i < 3; i++) {
      const p = t[i];
      const q = t[(i + 1) % 3];
      const k = [p, q].map((v) => v.join(',')).sort().join('|');
      // Skip the sheet's outer border: only real cracks get a line
      const onBorder = [0, 100].some((b) => (p[0] === b && q[0] === b) || (p[1] === b && q[1] === b));
      if (!onBorder && !seen.has(k)) {
        seen.add(k);
        edges.push([p, q]);
      }
    }
  }
  return { shards, edges };
};

let instance = 0;

const ShatterReveal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const linesRef = useRef<SVGSVGElement>(null);
  const shardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const seed = useMemo(() => 1337 + instance++ * 7919, []);
  const isSmall = typeof window !== 'undefined' && window.innerWidth < 700;
  const { shards, edges } = useMemo(() => buildShards(seed, isSmall ? 3 : 4, isSmall ? 4 : 3), [seed, isSmall]);
  const enabled = typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const wrap = wrapRef.current;
    const sheet = sheetRef.current;
    const lines = linesRef.current;
    if (!enabled || !wrap || !sheet || !lines) return;

    let raf = 0;
    let lastP = -1;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const top = wrap.getBoundingClientRect().top;
      // 0 when the section's top enters at the bottom of the screen, 1 once it reaches 40% from the top
      const p = clamp01((vh * 0.95 - top) / (vh * 0.55));
      if (Math.abs(p - lastP) < 0.0005) return;
      lastP = p;

      if (p >= 1) {
        sheet.style.visibility = 'hidden';
        return;
      }
      sheet.style.visibility = 'visible';
      const W = sheet.clientWidth;
      const H = sheet.clientHeight;
      const reach = Math.max(W, H);

      // Crack lines glow in first, then fade as the shards leave
      const crack = clamp01(p / 0.18);
      lines.style.opacity = String((0.18 + crack * 0.82) * (1 - clamp01((p - 0.35) / 0.3)));

      shards.forEach((s, i) => {
        const el = shardRefs.current[i];
        if (!el) return;
        const t = clamp01((p - 0.14 - s.delay * 0.38) / 0.48);
        const e = t * t; // accelerate like breaking ice
        const dx = s.dir[0] * s.dist * reach * e;
        const dy = s.dir[1] * s.dist * reach * e + H * 0.35 * e * e;
        el.style.transform = `translate3d(${dx}px, ${dy}px, ${s.z * e}px) rotate3d(${s.axis[0]}, ${s.axis[1]}, ${s.axis[2]}, ${s.spin * e}deg) scale(${1 - 0.25 * e})`;
        el.style.opacity = String(1 - clamp01((t - 0.45) / 0.55));
      });
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    // Only listen to scroll while the section is near the screen
    let listening = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !listening) {
          listening = true;
          window.addEventListener('scroll', schedule, { passive: true });
          window.addEventListener('resize', schedule);
          schedule();
        } else if (!entry.isIntersecting && listening) {
          listening = false;
          window.removeEventListener('scroll', schedule);
          window.removeEventListener('resize', schedule);
          schedule(); // settle into the final (covered or hidden) state
        }
      },
      { rootMargin: '50% 0px 50% 0px' },
    );
    io.observe(wrap);
    update();
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [enabled, shards]);

  return (
    <div className={styles.wrap} ref={wrapRef}>
      {children}
      {enabled && (
        <div className={styles.sheet} ref={sheetRef} aria-hidden="true">
          {shards.map((s, i) => (
            <div
              key={i}
              ref={(el) => {
                shardRefs.current[i] = el;
              }}
              className={styles.shard}
              style={{
                left: `${s.box.x}%`,
                top: `${s.box.y}%`,
                width: `${s.box.w}%`,
                height: `${s.box.h}%`,
                clipPath: `polygon(${s.pts.map(([x, y]) => `${x}% ${y}%`).join(',')})`,
                transformOrigin: s.origin,
                background: `linear-gradient(${s.angle}deg, rgba(186, 230, 253, ${s.shade}) 0%, rgba(12, 22, 40, 0.97) 55%, rgba(6, 11, 22, 0.98) 100%)`,
              }}
            />
          ))}
          <svg ref={linesRef} className={styles.lines} viewBox="0 0 100 100" preserveAspectRatio="none">
            {edges.map(([a, b], i) => (
              <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
            ))}
          </svg>
        </div>
      )}
    </div>
  );
};

export default ShatterReveal;

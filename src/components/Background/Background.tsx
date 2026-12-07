import React, { useEffect, useRef } from 'react';
import styles from './Background.module.css';

type Particle = { x: number; y: number; r: number; vx: number; vy: number; a: number; hue: 'g' | 'b'; depth: number; tw: number };
type Orb = { x: number; y: number; r: number; vx: number; vy: number; hue: 'g' | 'b'; depth: number };

const COLORS = { g: '125, 211, 252', b: '165, 180, 252' };

const Background: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    let particles: Particle[] = [];
    let orbs: Orb[] = [];
    let raf = 0;
    let scrollY = window.scrollY;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const init = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(Math.min(110, (w * h) / 14000));
      particles = Array.from({ length: count }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(0.5, 2.2),
        vx: rand(-0.08, 0.08),
        vy: rand(-0.35, -0.06),
        a: rand(0.25, 0.9),
        hue: Math.random() < 0.82 ? 'g' : 'b',
        depth: rand(0.2, 1),
        tw: rand(0, Math.PI * 2),
      }));

      orbs = Array.from({ length: 9 }, (_, i) => ({
        x: rand(0, w),
        y: rand(0, h),
        r: rand(6, 16),
        vx: rand(-0.15, 0.15),
        vy: rand(-0.2, 0.05),
        hue: i % 4 === 0 ? 'b' : 'g',
        depth: rand(0.4, 1.4),
      }));
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      const mx = (mouse.x - 0.5) * 30;
      const my = (mouse.y - 0.5) * 30;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = rand(0, w);
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        const py = (((p.y - scrollY * 0.15 * p.depth) % (h + 20)) + h + 20) % (h + 20);
        const alpha = p.a * (0.6 + 0.4 * Math.sin(t * 0.0015 + p.tw));
        ctx.beginPath();
        ctx.fillStyle = `rgba(${COLORS[p.hue]}, ${alpha})`;
        ctx.arc(p.x + mx * p.depth, py + my * p.depth, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const o of orbs) {
        o.x += o.vx;
        o.y += o.vy;
        if (o.y < -60) {
          o.y = h + 60;
          o.x = rand(0, w);
        }
        if (o.x < -60) o.x = w + 60;
        if (o.x > w + 60) o.x = -60;
        const oy = (((o.y - scrollY * 0.3 * o.depth) % (h + 120)) + h + 120) % (h + 120) - 60;
        const ox = o.x + mx * o.depth * 1.5;
        const glow = o.r * 5;
        const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, glow);
        g.addColorStop(0, `rgba(${COLORS[o.hue]}, 0.55)`);
        g.addColorStop(0.18, `rgba(${COLORS[o.hue]}, 0.25)`);
        g.addColorStop(1, `rgba(${COLORS[o.hue]}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ox, oy, glow, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    const onResize = () => init();
    const onScroll = () => (scrollY = window.scrollY);
    const onMouse = (e: MouseEvent) => {
      mouse.tx = e.clientX / w;
      mouse.ty = e.clientY / h;
    };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(loop);
    };

    init();
    if (reduced) draw(0);
    else raf = requestAnimationFrame(loop);

    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouse);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouse);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div className={styles.bg} aria-hidden="true">
      <div className={styles.aurora} />
      <div className={`${styles.blob} ${styles.blob1}`} />
      <div className={`${styles.blob} ${styles.blob2}`} />
      <div className={`${styles.blob} ${styles.blob3}`} />
      <div className={`${styles.blob} ${styles.blob4}`} />
      <div className={styles.vignette} />
      <canvas ref={canvasRef} className={styles.canvas} />
      <div className={styles.grain} />
    </div>
  );
};

export default Background;

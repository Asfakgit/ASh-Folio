import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { IconType } from 'react-icons';
import { SiFigma, SiGoogleplay } from 'react-icons/si';
import {
  BellRing,
  BookOpen,
  Bug,
  Building2,
  CalendarClock,
  Database,
  Globe,
  Layers,
  LayoutDashboard,
  MapPin,
  MessagesSquare,
  Printer,
  Search,
  ShoppingCart,
  Sparkles,
  TabletSmartphone,
  UtensilsCrossed,
  Video,
  Webhook,
  type LucideIcon,
} from 'lucide-react';
import { experience } from '../../data/portfolio';
import SectionHeading from '../SectionHeading/SectionHeading';
import styles from './Experience.module.css';

gsap.registerPlugin(ScrollTrigger);

// Icon names used in portfolio.ts → icon components
const ICONS: Record<string, LucideIcon | IconType> = {
  erp: LayoutDashboard,
  pos: ShoppingCart,
  chat: MessagesSquare,
  structure: Layers,
  print: Printer,
  bell: BellRing,
  web: Globe,
  book: BookOpen,
  video: Video,
  responsive: TabletSmartphone,
  table: UtensilsCrossed,
  webhook: Webhook,
  search: Search,
  database: Database,
  play: SiGoogleplay,
  figma: SiFigma,
  bug: Bug,
};

type Point = { readonly icon: string; readonly text: string };

const PointItem: React.FC<{ point: Point; main?: boolean }> = ({ point, main }) => {
  const Icon = ICONS[point.icon];
  return (
    <li className={`${styles.point} ${main ? styles.main : ''}`}>
      <span className={styles.pointIcon} aria-hidden="true">
        <Icon size={15} />
      </span>
      <span className={styles.pointText}>
        {point.text}
        {main && (
          <span className={styles.keyTag}>
            <Sparkles size={11} aria-hidden="true" /> Main contribution
          </span>
        )}
      </span>
    </li>
  );
};

// Moves the soft glow under the pointer
const onMove = (e: React.PointerEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const Experience: React.FC = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from(`.${styles.card}`, {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: `.${styles.card}`, start: 'top 85%' },
      });
      // Product cards and "other work" tiles rise in one after another
      [styles.products, styles.otherList].forEach((cls) => {
        const group = el.querySelector(`.${cls}`);
        if (!group) return;
        gsap.from(group.children, {
          y: 30,
          opacity: 0,
          stagger: 0.1,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,translate,opacity',
          scrollTrigger: { trigger: group, start: 'top 88%' },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="experience" className={styles.experience} ref={ref}>
      <div className="container">
        <SectionHeading eyebrow="Where I've Worked" title="Experience" />

        <article className={`glass ${styles.card}`}>
          <span className={styles.cardGlow} aria-hidden="true" />

          {/* Role, company, duration */}
          <header className={styles.head}>
            <span className={styles.logo} aria-hidden="true">
              <Building2 size={26} strokeWidth={1.7} />
            </span>
            <div className={styles.headText}>
              <h3 className={styles.role}>{experience.role}</h3>
              <p className={styles.company}>
                <strong>{experience.company}</strong>
                <span className={styles.metaItem}>
                  <MapPin size={14} aria-hidden="true" /> {experience.companyInfo}
                </span>
              </p>
            </div>
            <span className={styles.duration}>
              <CalendarClock size={15} aria-hidden="true" /> {experience.duration}
            </span>
          </header>

          <p className={styles.summary}>{experience.summary}</p>

          {/* What I did on each product */}
          <div className={styles.products}>
            {experience.products.map((p) => {
              const Icon = ICONS[p.icon];
              return (
                <section key={p.name} className={styles.product} onPointerMove={onMove} data-focus>
                  <span className={styles.productGlow} aria-hidden="true" />
                  <div className={styles.productHead}>
                    <span className={styles.productIcon} aria-hidden="true">
                      <Icon size={22} strokeWidth={1.8} />
                    </span>
                    <div>
                      <h4 className={styles.productName}>{p.name}</h4>
                      <p className={styles.productKind}>{p.kind}</p>
                    </div>
                  </div>
                  <ul className={styles.points}>
                    {'highlight' in p && <PointItem point={p.highlight} main />}
                    {p.points.map((pt) => (
                      <PointItem key={pt.text} point={pt} />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>

          {/* Work that isn't tied to one product */}
          <h4 className={styles.otherTitle}>Other work</h4>
          <ul className={styles.otherList}>
            {experience.other.map((o) => {
              const Icon = ICONS[o.icon];
              return (
                <li key={o.text} className={styles.otherItem}>
                  <span className={styles.otherIcon} aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  {o.text}
                </li>
              );
            })}
          </ul>
        </article>
      </div>
    </section>
  );
};

export default Experience;

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../../data/portfolio';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import styles from './FloatingAvatar.module.css';

/**
 * Ashfak's photo stays on screen everywhere; hover to expand, click to get in touch.
 * It steps aside once the contact section or footer is on screen (it only links there anyway), and on
 * phones it also stays out of the hero and slides away while scrolling down, so it never sits on top of what
 * you're reading; it comes back when you scroll up.
 */
// Phones and tablets: the avatar would cover content in the corner, so it gets out of the way there
const COMPACT = '(max-width: 1024px)';

const FloatingAvatar: React.FC<{ visible: boolean }> = ({ visible }) => {
  const [nearContact, setNearContact] = useState(false);
  const [scrollingDown, setScrollingDown] = useState(false);
  // Phones: the hero already has a full-width "Get In Touch" button, and the avatar would sit on top of it
  const [inHero, setInHero] = useState(() => window.matchMedia(COMPACT).matches && window.scrollY < window.innerHeight * 0.6);

  useEffect(() => {
    const seen = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
        setNearContact(seen.size > 0);
      },
      { rootMargin: '0px 0px -30% 0px' },
    );
    const targets = [document.getElementById('contact'), document.querySelector('footer')].filter(Boolean) as Element[];
    targets.forEach((t) => io.observe(t));

    const small = window.matchMedia(COMPACT);
    let lastY = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setInHero(small.matches && y < window.innerHeight * 0.6);
        if (Math.abs(y - lastY) < 8) return;
        setScrollingDown(small.matches && y > lastY && y > 200);
        lastY = y;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const tucked = nearContact || scrollingDown || inHero;

  return (
    <div className={`${styles.dock} ${tucked ? styles.tucked : ''}`}>
      <motion.button
        className={styles.avatar}
        onClick={() => scrollToTarget('#contact')}
        aria-label={`Contact ${profile.name}`}
        tabIndex={tucked ? -1 : 0}
        initial={{ opacity: 0, scale: 0.4, y: 40 }}
        animate={visible ? { opacity: 1, scale: 1, y: 0 } : {}}
        transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.9 }}
      >
        <span className={styles.ring}>
          <img src={profile.avatar} alt="" />
          <i className={styles.online} />
        </span>
        <span className={styles.text}>
          <strong>{profile.name}</strong>
          <small>Available for work · Say hi</small>
        </span>
      </motion.button>
    </div>
  );
};

export default FloatingAvatar;

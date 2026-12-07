import React from 'react';
import { ArrowUp } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { Mail } from 'lucide-react';
import { navLinks, profile } from '../../data/portfolio';
import { scrollToTarget } from '../../hooks/useSmoothScroll';
import styles from './Footer.module.css';

const Footer: React.FC = () => (
  <footer className={styles.footer}>
    <div className={`container ${styles.inner}`}>
      <div className={styles.brand}>
        <span className={styles.logo}>
          <b>A</b>SHFAK<b>.</b>
        </span>
        <small>
          {profile.fullTitle} & {profile.secondaryTitle}
        </small>
      </div>

      <div className={styles.socials}>
        <a href={profile.github} target="_blank" rel="noreferrer" className={styles.pill}>
          <FaGithub size={14} /> GitHub
        </a>
        <a href={`mailto:${profile.email}`} className={styles.pill}>
          <Mail size={14} /> Email
        </a>
      </div>

      <div className={styles.right}>
        <nav className={styles.links}>
          {navLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(l.href);
              }}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <small>© {new Date().getFullYear()} Ashfak. All rights reserved.</small>
      </div>

      <button className={styles.top} onClick={() => scrollToTarget(0)} aria-label="Back to top">
        <ArrowUp size={16} />
      </button>
    </div>
  </footer>
);

export default Footer;

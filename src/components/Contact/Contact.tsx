import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, Send, Copy, Check, ArrowUpRight } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { FaGithub } from 'react-icons/fa';
import { profile } from '../../data/portfolio';
import SectionHeading from '../SectionHeading/SectionHeading';
import styles from './Contact.module.css';

gsap.registerPlugin(ScrollTrigger);

type Status = 'idle' | 'sent';

/** Opens a WhatsApp chat with the message typed in (app on phones, WhatsApp Web on desktop). */
const whatsappLink = (text: string) => `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(text)}`;

const Contact: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Phones stack the form under the info, so it gets its own trigger
    const small = window.matchMedia('(max-width: 860px)').matches;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        `.${styles.info} > *`,
        { x: -60, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          stagger: 0.1,
          duration: 1,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: el, start: 'top 70%' },
        },
      );
      gsap.from(`.${styles.form}`, {
        y: 80,
        rotateX: -18,
        opacity: 0,
        duration: 1.3,
        ease: 'expo.out',
        scrollTrigger: small ? { trigger: `.${styles.form}`, start: 'top 88%' } : { trigger: el, start: 'top 70%' },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('botcheck')) return;
    const text = `Hi Ashfak, I'm ${data.get('name')} (${data.get('email')}).\n\n${data.get('message')}`;
    const url = whatsappLink(text);
    const win = window.open(url, '_blank', 'noopener');
    if (!win) window.location.href = url; // pop-up blocked: open it in this tab instead
    setStatus('sent');
    form.reset();
    setTimeout(() => setStatus('idle'), 5000);
  };

  return (
    <section id="contact" className={styles.contact} ref={ref}>
      <div className="container">
        <SectionHeading eyebrow="Get In Touch" title="Contact" />
        <div className={styles.layout}>
          <div className={styles.info}>
            <p className={styles.pitch}>
              Have an idea or a business that needs an app? Tell me about it. I reply to every message.
            </p>

            <div className={`glass ${styles.method}`} data-focus>
              <span className={styles.methodIcon}>
                <Mail size={20} />
              </span>
              <div className={styles.methodText}>
                <small>Email</small>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </div>
              <button className={styles.iconBtn} onClick={copyEmail} aria-label="Copy email address">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>

            <a href={profile.github} target="_blank" rel="noreferrer" className={`glass ${styles.method}`} data-focus>
              <span className={styles.methodIcon}>
                <FaGithub size={20} />
              </span>
              <div className={styles.methodText}>
                <small>GitHub</small>
                <span>@{profile.githubHandle}</span>
              </div>
              <span className={styles.iconBtn}>
                <ArrowUpRight size={16} />
              </span>
            </a>

            <div className={styles.available}>
              <span className={styles.dot} /> Open to new projects
            </div>
          </div>

          <form className={`glass ${styles.form}`} onSubmit={onSubmit}>
            <div className={styles.formHead}>
              <span className={styles.methodIcon}>
                <Send size={18} />
              </span>
              <div>
                <strong>Send a message</strong>
                <small>Opens a WhatsApp chat with me</small>
              </div>
            </div>

            <div className={styles.row}>
              <label className={styles.field}>
                <span>Your Name</span>
                <input name="name" required placeholder="Your name" autoComplete="name" />
              </label>
              <label className={styles.field}>
                <span>Your Email</span>
                <input name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
              </label>
            </div>
            <label className={styles.field}>
              <span>Message & Project Scope</span>
              <textarea name="message" required rows={5} placeholder="Tell me about your idea, timeline and what you need built…" />
            </label>
            <input type="checkbox" name="botcheck" className={styles.honeypot} tabIndex={-1} autoComplete="off" />

            <button type="submit" className={`btn btn--primary ${styles.submit}`}>
              {status === 'sent' ? (
                <>
                  <Check size={17} /> Opened in WhatsApp
                </>
              ) : (
                <>
                  Send Message <FaWhatsapp size={17} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;

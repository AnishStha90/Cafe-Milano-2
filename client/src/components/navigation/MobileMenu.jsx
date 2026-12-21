import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import ThemeSwitch from '../ui/ThemeSwitch';
import Logo from '../ui/Logo';
import { AnimatePresence, motion } from 'motion/react';
import { NAV_LINKS } from '../../config/site';
import { BeanDot } from '../ui/SectionLabel';
import { useContent } from '../../context/ContentContext';
import { Txt } from '../ui/Skeleton';

const ease = [0.76, 0, 0.24, 1];

export default function MobileMenu({ open, onClose }) {
  const panel = useRef(null);
  const site = useContent('site');

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const focusables = () => panel.current?.querySelectorAll('a, button');
    focusables()?.[0]?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const els = Array.from(focusables() || []);
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-cm-block="site"
          id="mobile-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-0 z-[55] flex flex-col overflow-y-auto bg-paper lg:hidden"
          initial={{ clipPath: 'circle(0% at calc(100% - 2.5rem) 2.25rem)' }}
          animate={{ clipPath: 'circle(150% at calc(100% - 2.5rem) 2.25rem)' }}
          exit={{ clipPath: 'circle(0% at calc(100% - 2.5rem) 2.25rem)' }}
          transition={{ duration: 0.8, ease }}
        >
          <div className="grain pointer-events-none absolute inset-0" />
          {/* Own top bar so the close button is always visible and inside the focus trap. */}
          <div className="container-x relative z-10 flex h-[var(--nav-h)] w-full shrink-0 items-center justify-between">
            <Link to="/" onClick={onClose} aria-label="Cafe Milano home">
              <Logo eager className="h-12 md:h-14" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-espresso/25 text-espresso transition-colors hover:border-red hover:text-red"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile" className="container-x relative flex flex-1 flex-col justify-center pt-6 pb-10">
            <ul className="space-y-1">
              {NAV_LINKS.map((l, i) => (
                <li key={l.to} className="overflow-hidden">
                  <motion.div initial={{ y: '110%' }} animate={{ y: 0 }} exit={{ y: '110%' }} transition={{ duration: 0.7, delay: 0.15 + i * 0.05, ease }}>
                    <NavLink
                      to={l.to}
                      end={l.to === '/'}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `flex items-baseline gap-4 py-1.5 font-display text-[clamp(2rem,10vw,3.75rem)] font-bold uppercase leading-none tracking-tight ${
                          isActive ? 'text-red' : 'text-espresso'
                        }`
                      }
                    >
                      <span className="label-tech text-gold">{l.index}</span>
                      <Txt v={site?.[l.key]} w="6ch" />
                    </NavLink>
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.div
              className="mt-12 flex items-center gap-3 text-espresso/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.5 }}
            >
              <BeanDot />
              <span className="label-tech"><Txt v={site?.tagline} w="14ch" /></span>
            </motion.div>
            <motion.div className="mt-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.55 }}>
              <ThemeSwitch labels />
            </motion.div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

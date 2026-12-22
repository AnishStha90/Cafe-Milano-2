import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import ThemeSwitch from '../ui/ThemeSwitch';
import Logo from '../ui/Logo';
import MobileMenu from './MobileMenu';
import { NAV_LINKS } from '../../config/site';
import { useLenis } from '../../animations/SmoothScroll';
import { heroOverPhoto } from '../../utils/hero';
import { useContent } from '../../context/ContentContext';
import { Txt } from '../ui/Skeleton';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const { pathname } = useLocation();
  const lenis = useLenis();
  const site = useContent('site');
  const home = useContent('home');
  // At the top of a full-screen hero photo the header switches to its light-on-dark colours.
  const onPhoto = pathname === '/' && heroOverPhoto(home) && !scrolled && !open;

  // The header stays pinned; scrolling only gives it a solid background.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);

  const links = NAV_LINKS.filter((l) => l.to !== '/');

  return (
    <>
      <header data-cm-block="site"
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500 ease-out-expo ${onPhoto ? 'dark' : ''} ${
          scrolled && !open ? 'border-b border-espresso/10 bg-paper/95 backdrop-blur-xl' : 'border-b border-transparent bg-transparent'}`}
      >
        <nav aria-label="Main" className="container-x flex h-[var(--nav-h)] items-center justify-between gap-6">
          <Link to="/" className="relative z-[60] shrink-0" aria-label="Cafe Milano home">
            <Logo eager animated tone={onPhoto ? 'dark' : 'auto'} className="h-16 md:h-20" />
          </Link>

          <ul className="hidden items-center gap-1 lg:flex" onPointerLeave={() => setHovered(null)}>
            {links.map((l) => (
              <li key={l.to} className="relative">
                <NavLink
                  to={l.to}
                  onPointerEnter={() => setHovered(l.to)}
                  onFocus={() => setHovered(l.to)}
                  className={({ isActive }) =>
                    `relative z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 font-display text-[0.8rem] font-medium uppercase tracking-[0.12em] transition-colors min-[1400px]:px-4 ${
                      isActive ? 'text-espresso' : `${onPhoto ? 'text-espresso/90' : 'text-espresso/65'} hover:text-espresso`
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className={`text-[0.6rem] ${onPhoto ? 'text-gold' : 'text-red'}`}>{l.index}</span>
                      <Txt v={site?.[l.key]} w="6ch" />
                      {isActive && (
                        <motion.span layoutId="nav-active" className="absolute inset-x-4 -bottom-0.5 h-px bg-red" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                      )}
                    </>
                  )}
                </NavLink>
                <AnimatePresence>
                  {hovered === l.to && (
                    <motion.span
                      layoutId="nav-hover"
                      className="absolute inset-0 rounded-full bg-espresso/[0.07]"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <span className="hidden sm:block">
              <ThemeSwitch />
            </span>
            <Link
              to="/contact"
              className="group hidden items-center gap-2 whitespace-nowrap rounded-full bg-red px-5 py-2.5 font-display text-[0.72rem] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-red-deep md:inline-flex lg:hidden xl:inline-flex"
            >
              <Txt v={site?.navCta} w="10ch" />
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="relative z-[60] flex h-11 w-11 items-center justify-center rounded-full border border-espresso/20 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((o) => !o)}
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 h-px w-5 bg-espresso transition-all duration-500 ease-out-expo ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 h-px w-5 bg-espresso transition-all duration-500 ease-out-expo ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
              </span>
            </button>
          </div>
        </nav>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
}

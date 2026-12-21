import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery';

const styles = {
  primary: 'bg-red text-white hover:bg-red-deep',
  light: 'bg-cream text-espresso hover:bg-white',
  ghost: 'border border-current/30 text-current hover:border-current',
  dark: 'bg-espresso text-cream hover:bg-deep',
};

/**
 * CTA with a subtle magnetic pull on desktop and a sliding fill on hover.
 * Renders a router Link (to), anchor (href) or button.
 */
export default function MagneticButton({ to, href, variant = 'primary', className = '', children, icon: Icon, strength = 0.28, ...rest }) {
  const ref = useRef(null);
  const inner = useRef(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const magnetic = fine && !reduced;

  const onMove = (e) => {
    if (!magnetic) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    ref.current.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`;
    inner.current.style.transform = `translate3d(${x * strength * 0.4}px, ${y * strength * 0.4}px, 0)`;
  };
  const onLeave = () => {
    if (!ref.current) return;
    ref.current.style.transform = '';
    inner.current.style.transform = '';
  };

  const cls = `group relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-3.5 font-display text-[0.78rem] font-medium uppercase tracking-[0.16em] transition-[background-color,color,border-color,transform] duration-500 ease-out-expo will-change-transform ${styles[variant]} ${className}`;
  const content = (
    <span ref={inner} className="relative z-10 inline-flex items-center gap-3 transition-transform duration-500 ease-out-expo">
      <span className="relative overflow-hidden">
        <span className="block transition-transform duration-500 ease-out-expo group-hover:-translate-y-full">{children}</span>
        <span aria-hidden="true" className="absolute inset-0 block translate-y-full transition-transform duration-500 ease-out-expo group-hover:translate-y-0">
          {children}
        </span>
      </span>
      {Icon && <Icon aria-hidden="true" className="h-4 w-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-rotate-45" />}
    </span>
  );
  const common = { ref, className: cls, onPointerMove: onMove, onPointerLeave: onLeave, 'data-cursor': 'hover', ...rest };

  if (to) return <Link to={to} {...common}>{content}</Link>;
  if (href) return <a href={href} {...common}>{content}</a>;
  return <button type="button" {...common}>{content}</button>;
}

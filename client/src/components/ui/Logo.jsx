import { useEffect, useState } from 'react';
import { BRAND } from '../../config/site';
import { useTheme } from '../../context/ThemeContext';
import { isAdminPath } from '../../utils/theme';
import { useIntro } from '../../context/IntroContext';
import { useReducedMotion } from '../../hooks/useMediaQuery';

const IDLE_EVERY = 8000; // ms between the small idle movements

const CURTAIN = 900; // ms the preloader curtain still covers the header after it reports done

const loadParts = (dark) =>
  Promise.all(
    BRAND.logoLayers.map((part) => {
      const img = new Image();
      img.src = `/brand/logo-${part}${dark ? '-dark' : ''}.webp`;
      return img.decode().catch(() => {});
    })
  );

/**
 * The Cafe Milano logo exactly as uploaded, with only the white background removed.
 * On the dark theme it gets a thin cream outline so it stays readable.
 * Proportions are always preserved: set height OR width, never both.
 *
 * `tone` forces the light or dark version, for example on a dark card.
 * `animated` builds it from its parts (the C, the mountains, the bean and the
 * wordmark) so it can move: when the page opens and on hover the C draws in, the
 * mountains rise, the bean settles and a light sweeps across the name. In between,
 * every few seconds, the bean rocks and the light passes again. Nothing moves when
 * the visitor prefers reduced motion.
 */
export default function Logo({ className = 'h-10', eager = false, animated = false, tone = 'auto', alt = 'Cafe Milano – 100% Nepalese Coffee' }) {
  const { theme } = useTheme();
  // tone 'auto' follows the site theme (the admin area is always light); 'light' / 'dark' force a version.
  const dark = tone === 'auto' ? theme === 'dark' && !isAdminPath() : tone === 'dark';
  const reduced = useReducedMotion();
  const intro = useIntro();
  const introDone = intro?.done ?? true;
  const curtain = intro?.showPreloader ? CURTAIN : 0;
  const moves = animated && !reduced;
  // 'wait' (hidden until the opening animation) -> 'draw' -> 'rest' <-> 'idle'
  const [phase, setPhase] = useState(moves ? 'wait' : 'rest');
  const playing = moves && (phase === 'draw' || phase === 'idle');

  // Fetch the parts ahead of time so the animation never starts blank.
  useEffect(() => {
    if (moves) loadParts(dark);
  }, [moves, dark]);

  // Opening animation, once the preloader is out of the way. Slow connections don't
  // wait for the parts: after 1.5s the logo shows regardless.
  useEffect(() => {
    if (!moves || !introDone || phase !== 'wait') return undefined;
    let live = true;
    const start = (next) => {
      if (live) setPhase(next);
      live = false;
    };
    const timeout = setTimeout(() => start('rest'), curtain + 1500);
    const uncovered = new Promise((r) => setTimeout(r, curtain));
    Promise.all([loadParts(dark), uncovered]).then(() => start('draw'));
    return () => {
      live = false;
      clearTimeout(timeout);
    };
  }, [moves, introDone, curtain, phase, dark]);

  useEffect(() => {
    if (!moves || phase !== 'rest') return undefined;
    const t = setTimeout(() => setPhase('idle'), IDLE_EVERY);
    return () => clearTimeout(t);
  }, [moves, phase]);

  const draw = () => moves && phase !== 'wait' && setPhase('draw');

  const ratio = { aspectRatio: `${BRAND.logoRatio}` };
  const still = (
    <picture>
      <source
        srcSet={`${dark ? BRAND.logoDark : BRAND.logo} 600w, ${dark ? BRAND.logoDarkLarge : BRAND.logoLarge} 1200w`}
        type="image/webp"
        sizes="(max-width: 768px) 160px, 260px"
      />
      <img
        src={dark ? BRAND.logoDarkPng : BRAND.logoPng}
        alt={alt}
        width={600}
        height={Math.round(600 / BRAND.logoRatio)}
        className={`w-auto select-none ${animated ? 'h-full' : className}`}
        style={ratio}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable="false"
      />
    </picture>
  );

  if (!animated) return still;

  const suffix = dark ? '-dark' : '';
  return (
    <span
      className={`cm-logo relative inline-block ${playing ? `is-${phase}` : ''} ${className}`}
      style={ratio}
      onPointerEnter={draw}
      onFocus={draw}
    >
      {/* The plain logo is always there for layout, screen readers and before the parts load. */}
      <span className={`block h-full ${playing || (moves && phase === 'wait') ? 'opacity-0' : ''}`}>{still}</span>
      {playing && (
        <span key={phase} aria-hidden="true" className="absolute inset-0">
          {BRAND.logoLayers.map((part) => (
            <img
              key={part}
              src={`/brand/logo-${part}${suffix}.webp`}
              alt=""
              draggable="false"
              className={`cm-logo-part cm-logo-${part} absolute inset-0 h-full w-full select-none`}
            />
          ))}
          <span className="cm-logo-shine absolute inset-0" onAnimationEnd={() => setPhase('rest')} style={{ maskImage: `url(/brand/logo-word${suffix}.webp)`, WebkitMaskImage: `url(/brand/logo-word${suffix}.webp)` }} />
        </span>
      )}
    </span>
  );
}

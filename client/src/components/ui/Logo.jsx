import { useEffect, useState } from 'react';
import { BRAND } from '../../config/site';
import { useTheme } from '../../context/ThemeContext';
import { isAdminPath } from '../../utils/theme';
import { useReducedMotion } from '../../hooks/useMediaQuery';

/**
 * The Cafe Milano logo exactly as uploaded, with only the white background removed.
 * On the dark theme it gets a thin cream outline so it stays readable.
 * Proportions are always preserved: set height OR width, never both.
 *
 * `tone` forces the light or dark version, for example on a dark card.
 * `animated` builds it from its parts (the C, the mountains, the bean and the
 * wordmark) so it can play a short animation when hovered: the C draws in, the
 * mountains rise, the bean settles and a light sweeps across the name.
 */
export default function Logo({ className = 'h-10', eager = false, animated = false, tone = 'auto', alt = 'Cafe Milano – 100% Nepalese Coffee' }) {
  const { theme } = useTheme();
  // tone 'auto' follows the site theme (the admin area is always light); 'light' / 'dark' force a version.
  const dark = tone === 'auto' ? theme === 'dark' && !isAdminPath() : tone === 'dark';
  const reduced = useReducedMotion();
  const [playing, setPlaying] = useState(false);

  // Fetch the parts ahead of the first hover so the animation never starts blank.
  useEffect(() => {
    if (!animated || reduced) return;
    BRAND.logoLayers.forEach((part) => {
      const img = new Image();
      img.src = `/brand/logo-${part}${dark ? '-dark' : ''}.webp`;
    });
  }, [animated, reduced, dark]);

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
      className={`cm-logo relative inline-block ${playing ? 'is-playing' : ''} ${className}`}
      style={ratio}
      onPointerEnter={() => !reduced && setPlaying(true)}
      onFocus={() => !reduced && setPlaying(true)}
    >
      {/* The plain logo is always there for layout, screen readers and before the parts load. */}
      <span className={`block h-full ${playing ? 'invisible' : ''}`}>{still}</span>
      {playing && (
        <span aria-hidden="true" className="absolute inset-0">
          {BRAND.logoLayers.map((part) => (
            <img
              key={part}
              src={`/brand/logo-${part}${suffix}.webp`}
              alt=""
              draggable="false"
              className={`cm-logo-part cm-logo-${part} absolute inset-0 h-full w-full select-none`}
            />
          ))}
          <span className="cm-logo-shine absolute inset-0" onAnimationEnd={() => setPlaying(false)} style={{ maskImage: `url(/brand/logo-word${suffix}.webp)`, WebkitMaskImage: `url(/brand/logo-word${suffix}.webp)` }} />
        </span>
      )}
    </span>
  );
}

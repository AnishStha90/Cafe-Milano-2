import { BRAND } from '../../config/site';

/**
 * The original Cafe Milano logo. The only change from the uploaded file is
 * a transparent background (white removed) so it sits on dark sections.
 * Proportions are always preserved: set height OR width, never both.
 */
export default function Logo({ className = 'h-10', eager = false, alt = 'Cafe Milano – 100% Nepalese Coffee' }) {
  return (
    <picture>
      <source srcSet={`${BRAND.logo} 600w, ${BRAND.logoLarge} 1200w`} type="image/webp" sizes="(max-width: 768px) 160px, 240px" />
      <img
        src={BRAND.logoPng}
        alt={alt}
        width={600}
        height={Math.round(600 / BRAND.logoRatio)}
        className={`w-auto select-none ${className}`}
        style={{ aspectRatio: `${BRAND.logoRatio}` }}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        draggable="false"
      />
    </picture>
  );
}

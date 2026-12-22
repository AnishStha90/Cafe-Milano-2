import { assetUrl } from '../../services/api';

// Photos shipped with the site have an 800px version next to the full-size one.
const BUNDLED = /^\/media\/photos\/(?!.*-sm\.webp$).+\.webp$/;

/**
 * A photo that fills its (positioned) parent. The path comes from the database:
 * `undefined` means "not loaded yet" and shows a skeleton, empty shows nothing.
 */
export default function Photo({ src, alt = '', sizes = '100vw', eager = false, className = '' }) {
  if (src === undefined) return <div aria-hidden="true" className="sk sk-block absolute inset-0 !h-full !rounded-none" />;
  if (!src) return null;
  return (
    <img
      src={assetUrl(src)}
      srcSet={BUNDLED.test(src) ? `${src.replace(/\.webp$/, '-sm.webp')} 800w, ${src} 2000w` : undefined}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      draggable="false"
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}

import { BeanDot } from './SectionLabel';

/** Infinite text marquee. Content is duplicated for a seamless loop; the copy is hidden from AT. */
export default function Marquee({ items, className = '', itemClassName = '', duration = 30, reverse = false, separator = 'bean' }) {
  // Content not loaded yet (or the database is down): keep the band's height with placeholders.
  if (!items) {
    return (
      <div className={`relative flex overflow-hidden ${className}`} aria-hidden="true">
        <div className="flex shrink-0 items-center">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={`flex items-center ${itemClassName}`}>
              <span className="px-6 md:px-10"><span className="sk" style={{ width: '6ch' }} /></span>
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (!items.length) return null;
  const row = (hidden) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <span key={i} className={`flex items-center ${itemClassName}`}>
          <span className="whitespace-nowrap px-6 md:px-10">{it}</span>
          {separator === 'bean' ? <BeanDot className="h-6 w-4 md:h-9 md:w-6" /> : <span className="text-red">{separator}</span>}
        </span>
      ))}
    </div>
  );
  return (
    <div className={`relative flex overflow-hidden ${className}`}>
      <div
        className="animate-marquee flex w-max"
        style={{ '--marquee-duration': `${duration}s`, animationDirection: reverse ? 'reverse' : 'normal' }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

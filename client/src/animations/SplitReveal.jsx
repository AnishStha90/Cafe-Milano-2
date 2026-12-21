import { useRef } from 'react';
import { gsap, useGSAP } from './gsap';
import { useReducedMotion } from '../hooks/useMediaQuery';

// Splits text into masked words (or chars) and reveals them with a stagger.
// Screen readers get the full string via aria-label.
export default function SplitReveal({
  as: Tag = 'span',
  text,
  className = '',
  by = 'word',
  delay = 0,
  stagger = 0.06,
  duration = 1.1,
  trigger = 'scroll',
  play = true,
  start = 'top 85%',
  wordClassName = '',
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const raw = Array.isArray(text) ? text : [text];
  // Content from the database may not be available yet: show skeleton lines.
  const missing = text == null || raw.some((l) => (typeof l === 'string' ? false : typeof l?.text !== 'string'));
  const lines = missing ? [] : raw.filter((l) => (typeof l === 'string' ? l : l.text));

  useGSAP(
    () => {
      if (!play || missing) return;
      const targets = ref.current.querySelectorAll('[data-split]');
      if (reduced) {
        gsap.set(targets, { yPercent: 0, opacity: 1 });
        return;
      }
      gsap.fromTo(
        targets,
        { yPercent: 110, rotate: 4, opacity: 0 },
        {
          yPercent: 0,
          rotate: 0,
          opacity: 1,
          duration,
          ease: 'expo.out',
          stagger,
          delay,
          ...(trigger === 'scroll' && { scrollTrigger: { trigger: ref.current, start, once: true } }),
        }
      );
    },
    { scope: ref, dependencies: [play, reduced, missing] }
  );

  if (missing) {
    return (
      <Tag ref={ref} className={`${className} flex flex-col gap-[0.25em]`} aria-hidden="true">
        {raw.map((_, i) => (
          <span key={i} className="sk" style={{ width: `${[9, 7, 8, 6][i % 4]}ch`, height: '0.8em' }} />
        ))}
      </Tag>
    );
  }

  return (
    <Tag ref={ref} className={className} aria-label={lines.map((l) => (typeof l === 'string' ? l : l.text)).join(' ')}>
      {lines.map((line, li) => {
        const content = typeof line === 'string' ? line : line.text;
        const lineClass = typeof line === 'string' ? '' : line.className || '';
        const units = by === 'char' ? Array.from(content) : content.split(' ');
        return (
          <span key={li} className={`line-mask ${lineClass}`} aria-hidden="true">
            {units.map((u, i) => (
              <span key={i} className="inline-block overflow-hidden align-bottom">
                <span data-split className={`inline-block will-change-transform ${wordClassName}`} style={{ opacity: play ? undefined : 0 }}>
                  {u === ' ' ? '\u00A0' : u}
                  {by === 'word' && i < units.length - 1 ? '\u00A0' : ''}
                </span>
              </span>
            ))}
          </span>
        );
      })}
    </Tag>
  );
}
